-- Migration number: 0003 	 2026-12-17T04:30:09.096Z

CREATE TABLE order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    order_id TEXT NOT NULL,
    product_id INTEGER NOT NULL,

    product_name TEXT NOT NULL,
    sku TEXT NOT NULL,

    quantity INTEGER NOT NULL CHECK (quantity > 0),

    unit_price INTEGER NOT NULL
        CHECK (unit_price >= 0),

    total_price INTEGER NOT NULL
        CHECK (total_price = quantity * unit_price),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (order_id)
        REFERENCES orders(id),

    FOREIGN KEY (product_id)
        REFERENCES products(id),

    UNIQUE (order_id, product_id)
);

CREATE INDEX idx_order_items_order_id
ON order_items(order_id);
