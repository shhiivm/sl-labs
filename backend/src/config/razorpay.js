
export const RAZORPAY_CONFIG = Object.freeze({
  baseUrl: "https://api.razorpay.com/v1",
  currency: "INR",
  timeoutMs: 15000,
});

export function getRazorpayConfig(env) {
  const keyId = env.RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;
  const mode = env.RAZORPAY_MODE;

  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay credentials are not configured"
    );
  }

  // Only allow test credentials during development.
  if (mode !== "test") {
    throw new Error(
      "Only Razorpay test mode is currently supported"
    );
  }

  if (!keyId.startsWith("rzp_test_")) {
    throw new Error(
      "Invalid Razorpay test credentials"
    );
  }

  return {
    ...RAZORPAY_CONFIG,
    keyId,
    keySecret,
    mode,
  };
}
