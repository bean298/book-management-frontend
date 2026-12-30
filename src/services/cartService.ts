import { apiRequest } from "./apiClient";
import type { Cart } from "../types/cart";

// GET /api/v1/cart/get-cart-of-user
export async function getUserCart(signal?: AbortSignal): Promise<Cart> {
  const data = await apiRequest<Cart>(`/api/v1/cart/get-cart-of-user`, {
    signal,
  });

  return data;
}
