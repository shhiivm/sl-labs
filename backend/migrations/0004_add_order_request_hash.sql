-- Migration number: 0004 	 2026-12-17T04:39:49.740Z
ALTER TABLE orders ADD COLUMN request_hash TEXT;
