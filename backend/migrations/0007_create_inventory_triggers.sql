-- Migration number: 0007 	 2026-12-17T08:54:09.123Z

-- Validate and reserve inventory when inserting order items

CREATE TRIGGER reserve_order_item_stock
BEFORE INSERT ON order_items
WHEN (
    SELECT reservation_status
    FROM orders
    WHERE id = NEW.order_id
) = 'reserved'
BEGIN

    SELECT CASE
        WHEN NOT EXISTS (
            SELECT 1
            FROM products
            WHERE id = NEW.product_id
            AND active = 1
            AND price = NEW.unit_price
            AND stock - reserved_stock >= NEW.quantity
        )
        THEN RAISE(ABORT, 'INVENTORY_CONFLICT')
    END;

    UPDATE products
    SET reserved_stock = reserved_stock + NEW.quantity,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.product_id;

END;


-- Release inventory when a reservation expires

CREATE TRIGGER release_order_stock
AFTER UPDATE OF reservation_status ON orders
WHEN OLD.reservation_status = 'reserved'
AND NEW.reservation_status = 'released'
BEGIN

    UPDATE products
    SET reserved_stock = reserved_stock - (
        SELECT quantity
        FROM order_items
        WHERE order_id = NEW.id
        AND product_id = products.id
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE id IN (
        SELECT product_id
        FROM order_items
        WHERE order_id = NEW.id
    );

END;


-- Deduct inventory after a verified successful payment

CREATE TRIGGER consume_order_stock
AFTER UPDATE OF reservation_status ON orders
WHEN OLD.reservation_status = 'reserved'
AND NEW.reservation_status = 'consumed'
BEGIN

    UPDATE products
    SET stock = stock - (
        SELECT quantity
        FROM order_items
        WHERE order_id = NEW.id
        AND product_id = products.id
    ),
    reserved_stock = reserved_stock - (
        SELECT quantity
        FROM order_items
        WHERE order_id = NEW.id
        AND product_id = products.id
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE id IN (
        SELECT product_id
        FROM order_items
        WHERE order_id = NEW.id
    );

END;
