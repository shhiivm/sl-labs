-- Migration number: 0006 	 2026-12-17T08:53:27.444Z

ALTER TABLE products
ADD COLUMN reserved_stock INTEGER NOT NULL DEFAULT 0
CHECK (reserved_stock >= 0 AND reserved_stock <= stock);

ALTER TABLE orders
ADD COLUMN reservation_status TEXT NOT NULL DEFAULT 'none'
CHECK (reservation_status IN (
    'none',
    'reserved',
    'released',
    'consumed'
));

ALTER TABLE orders
ADD COLUMN reservation_expires_at INTEGER;

CREATE INDEX idx_orders_reservation_expiry
ON orders(reservation_status, reservation_expires_at);
