
import { INVENTORY_CONFIG } from "../config/inventory.js";

export function getReservationExpiry() {
  return Math.floor(Date.now() / 1000)
    + INVENTORY_CONFIG.reservationMinutes * 60;
}

export async function releaseExpiredReservations(db) {
  const now = Math.floor(Date.now() / 1000);

  const result = await db.prepare(`
    UPDATE orders
    SET reservation_status = 'released',
        order_status = 'cancelled',
        updated_at = CURRENT_TIMESTAMP
    WHERE reservation_status = 'reserved'
    AND reservation_expires_at <= ?
    AND order_status = 'pending'
    AND payment_status = 'pending'
  `).bind(now).run();

  return {
    released: result.meta.changes,
  };
}
