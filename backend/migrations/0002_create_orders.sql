-- Migration number: 0002 	 2026-12-17T04:28:49.768Z

CREATE TABLE orders (
    id TEXT PRIMARY KEY,
    order_number TEXT NOT NULL UNIQUE,
    idempotency_key TEXT NOT NULL UNIQUE,

    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,

    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'India',

    subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
    shipping_charge INTEGER NOT NULL DEFAULT 0
        CHECK (shipping_charge >= 0),
    discount INTEGER NOT NULL DEFAULT 0
        CHECK (discount >= 0),
    total INTEGER NOT NULL CHECK (total >= 0),

    currency TEXT NOT NULL DEFAULT 'INR',

    order_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (order_status IN (
            'pending',
            'confirmed',
            'processing',
            'shipped',
            'delivered',
            'cancelled'
        )),

    payment_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (payment_status IN (
            'pending',
            'paid',
            'failed',
            'refunded',
            'partially_refunded'
        )),

    customer_notes TEXT,

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (total = subtotal + shipping_charge - discount)
);

CREATE INDEX idx_orders_created_at
ON orders(created_at);

CREATE INDEX idx_orders_payment_status
ON orders(payment_status);

CREATE INDEX idx_orders_order_status
ON orders(order_status);
