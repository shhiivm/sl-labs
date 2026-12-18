
import {
  getRazorpayConfig,
} from "../config/razorpay.js";

export class RazorpayError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = "RazorpayError";
    this.status = status;
  }
}

export async function razorpayRequest(
  env,
  endpoint,
  { method = "GET", body } = {}
) {
  const config = getRazorpayConfig(env);

  const credentials = btoa(
    `${config.keyId}:${config.keySecret}`
  );

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    config.timeoutMs
  );

  try {
    const response = await fetch(
      `${config.baseUrl}${endpoint}`,
      {
        method,
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body:
          body === undefined
            ? undefined
            : JSON.stringify(body),
        signal: controller.signal,
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new RazorpayError(
        "Razorpay API request failed",
        response.status
      );
    }

    return result;
  } catch (error) {
    if (error instanceof RazorpayError) {
      throw error;
    }

    if (error.name === "AbortError") {
      throw new RazorpayError(
        "Razorpay request timed out",
        504
      );
    }

    throw new RazorpayError(
      "Unable to communicate with Razorpay",
      502
    );
  } finally {
    clearTimeout(timeout);
  }
}
