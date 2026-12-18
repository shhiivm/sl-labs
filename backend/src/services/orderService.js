
import { calculateShipping } from "./shippingService.js";
import {
  getReservationExpiry,
  releaseExpiredReservations,
} from "./inventoryService.js";

export class OrderError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

async function getRequestHash(data) {
  const bytes = new TextEncoder().encode(
    JSON.stringify(data)
  );

  const hash = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

function publicOrder(order) {
  return {
    id: order.id,
    orderNumber: order.order_number,
    subtotal: order.subtotal,
    shippingCharge: order.shipping_charge,
    total: order.total,
    currency: order.currency,
    orderStatus: order.order_status,
    paymentStatus: order.payment_status,
	reservationStatus: order.reservation_status,
reservationExpiresAt: order.reservation_expires_at,
  };
}

async function findExistingOrder(db, key, hash) {
  const order = await db.prepare(`
    SELECT * FROM orders
    WHERE idempotency_key = ?
  `).bind(key).first();

  if (!order) return null;

  if (order.request_hash !== hash) {
    throw new OrderError(
      "Checkout key already used for a different order",
      409
    );
  }
  if (
  order.reservation_status === "released" ||
  order.order_status === "cancelled"
) {
  throw new OrderError(
    "This checkout has expired. Please start a new checkout.",
    409
  );
}

  return publicOrder(order);
}

export async function createOrder(db, data) {
	await releaseExpiredReservations(db);
  const hash = await getRequestHash(data);

  // Prevent duplicate orders
  const existing = await findExistingOrder(
    db, data.idempotencyKey, hash
  );

  if (existing) {
    return { order: existing, reused: true };
  }

  const orderId = crypto.randomUUID();

  const orderNumber =
    "SL-" + orderId.replace(/-/g, "").toUpperCase();

  const orderItems = [];
  let subtotal = 0;

  // Fetch actual product details from D1
  for (const item of data.items) {
    const product = await db.prepare(`
  SELECT
    id,
    name,
    sku,
    price,
    stock,
    reserved_stock,
    stock - reserved_stock AS available_stock,
    active
  FROM products
  WHERE id = ?
`).bind(item.productId).first();

    if (!product || product.active !== 1) {
      throw new OrderError(
        "A selected product is unavailable", 409
      );
    }

    if (product.available_stock < item.quantity) {
  throw new OrderError(
    `Insufficient stock for ${product.name}`,
    409
  );
}

    const itemTotal = product.price * item.quantity;

    subtotal += itemTotal;

    orderItems.push({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: item.quantity,
      unitPrice: product.price,
      totalPrice: itemTotal,
    });
  }

  // Calculate shipping on the backend
  const shippingCharge = calculateShipping(subtotal);
  const discount = 0;
  const total = subtotal + shippingCharge - discount;

  if (!Number.isSafeInteger(total) || total <= 0) {
    throw new OrderError("Invalid order total");
  }

  // Prepare order insertion
  const reservationExpiresAt = getReservationExpiry();

const orderStatement = db.prepare(`
  INSERT INTO orders (
    id,
    order_number,
    idempotency_key,
    request_hash,
    customer_name,
    phone,
    email,
    address_line1,
    address_line2,
    city,
    state,
    pincode,
    country,
    subtotal,
    shipping_charge,
    discount,
    total,
    currency,
    order_status,
    payment_status,
    customer_notes,
    reservation_status,
    reservation_expires_at
  )
  VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?
  )
`).bind(
  orderId,
  orderNumber,
  data.idempotencyKey,
  hash,
  data.customer.name,
  data.customer.phone,
  data.customer.email || null,
  data.address.line1,
  data.address.line2 || null,
  data.address.city,
  data.address.state,
  data.address.pincode,
  data.address.country,
  subtotal,
  shippingCharge,
  discount,
  total,
  "INR",
  "pending",
  "pending",
  data.notes || null,
  "reserved",
  reservationExpiresAt
);


  // Prepare order item insertions
  const itemStatements = orderItems.map(item =>
    db.prepare(`
      INSERT INTO order_items (
        order_id,
        product_id,
        product_name,
        sku,
        quantity,
        unit_price,
        total_price
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      orderId,
      item.productId,
      item.productName,
      item.sku,
      item.quantity,
      item.unitPrice,
      item.totalPrice
    )
  );

  // Execute all insertions atomically

try {
  await db.batch([
    orderStatement,
    ...itemStatements,
  ]);
} catch (error) {
  const existing = await findExistingOrder(
    db,
    data.idempotencyKey,
    hash
  );

  if (existing) {
    return { order: existing, reused: true };
  }

  if (String(error.message).includes("INVENTORY_CONFLICT")) {
    throw new OrderError(
      "Product price or availability has changed. Please refresh your cart.",
      409
    );
  }

  throw error;
}


  return {
    reused: false,
    order: {
      id: orderId,
      orderNumber,
      subtotal,
      shippingCharge,
      total,
      currency: "INR",
      orderStatus: "pending",
      paymentStatus: "pending",
	  reservationStatus: "reserved",
reservationExpiresAt,
    },
  };
}
