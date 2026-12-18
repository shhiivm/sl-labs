-- 0006 was applied empty. The triggers in 0007 depend on these columns.
ALTER TABLE products
ADD COLUMN reserved_stock INTEGER NOT NULL DEFAULT 0
    CHECK (reserved_stock BETWEEN 0 AND stock);

-- Orders created before reservations were introduced never held stock.
ALTER TABLE orders
ADD COLUMN reservation_status TEXT NOT NULL DEFAULT 'none'
    CHECK (reservation_status IN ('none', 'reserved', 'released', 'consumed'));

ALTER TABLE orders
ADD COLUMN reservation_expires_at INTEGER
    CHECK (reservation_status <> 'reserved' OR reservation_expires_at IS NOT NULL);

CREATE INDEX idx_orders_reservation_expiry
ON orders (reservation_expires_at)
WHERE reservation_status = 'reserved';
