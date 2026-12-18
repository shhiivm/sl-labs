
const API_URL = import.meta.env.VITE_API_URL;

export async function getShippingPolicy() {
  const response = await fetch(
    `${API_URL}/api/shipping/policy`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error("Unable to load shipping policy");
  }

  const policy = result.data ?? result;

  if (
    !Number.isSafeInteger(policy.standardCharge) ||
    !Number.isSafeInteger(policy.freeShippingThreshold) ||
    policy.standardCharge < 0 ||
    policy.freeShippingThreshold < 0
  ) {
    throw new Error("Invalid shipping policy");
  }

  return policy;
}

export function calculateShipping(subtotal, policy) {
  if (subtotal === 0) return 0;

  if (subtotal >= policy.freeShippingThreshold) {
    return 0;
  }

  return policy.standardCharge;
}
