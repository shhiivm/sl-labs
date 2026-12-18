
import { SHIPPING_CONFIG } from "../config/shipping.js";

export function calculateShipping(subtotal) {
  if (!Number.isSafeInteger(subtotal) || subtotal < 0) {
    throw new Error("Invalid subtotal");
  }

  if (subtotal === 0) {
    return 0;
  }

  return subtotal >= SHIPPING_CONFIG.freeShippingThreshold
    ? 0
    : SHIPPING_CONFIG.standardCharge;
}

export function getShippingSummary(subtotal) {
  const shippingCharge = calculateShipping(subtotal);

  return {
    subtotal,
    shippingCharge,
    total: subtotal + shippingCharge,
    freeShipping: subtotal >= SHIPPING_CONFIG.freeShippingThreshold,
    amountToFreeShipping: Math.max(
      0,
      SHIPPING_CONFIG.freeShippingThreshold - subtotal
    ),
    currency: SHIPPING_CONFIG.currency,
  };
}
