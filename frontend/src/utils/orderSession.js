
const STORAGE_KEY = "sllabs_order_session_v1";

export function saveOrderSession(order, cartItems) {
  const session = {
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      subtotal: order.subtotal,
      shippingCharge: order.shippingCharge,
      total: order.total,
      currency: order.currency,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      reservationStatus: order.reservationStatus,
      reservationExpiresAt: order.reservationExpiresAt,
    },

    items: cartItems.map((item) => ({
      id: item.id,
      name: item.name,
      image: item.image,
      volume: item.volume,
      quantity: item.quantity,
      price: item.price,
    })),

    savedAt: Date.now(),
  };

  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(session)
    );
  } catch {
    // Navigation state remains available
    // if browser storage is unavailable.
  }

  return session;
}

export function getOrderSession(orderId) {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);

    if (!saved) return null;

    const session = JSON.parse(saved);

    if (
      !session?.order?.id ||
      session.order.id !== orderId ||
      !Array.isArray(session.items)
    ) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function clearOrderSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be unavailable.
  }
}
