-- Migration number: 0005
-- 0004 was applied while empty, so the column is added here.

ALTER TABLE orders ADD COLUMN request_hash TEXT;
