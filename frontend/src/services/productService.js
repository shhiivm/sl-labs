
import { apiRequest } from "./api";

export async function getProducts() {
  const result = await apiRequest("/api/products");
  return result.data;
}

export async function getProductBySlug(slug) {
  const result = await apiRequest(
    `/api/products/${encodeURIComponent(slug)}`
  );

  return result.data;
}
