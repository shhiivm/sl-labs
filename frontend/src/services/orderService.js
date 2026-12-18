
const API_URL = import.meta.env.VITE_API_URL;

export async function createOrder(orderData) {
  const response = await fetch(`${API_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(orderData),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    const error = new Error(
      result.message || "Unable to create order"
    );

    error.status = response.status;
    error.details = result.errors || [];

    throw error;
  }

  return result.data;
}
