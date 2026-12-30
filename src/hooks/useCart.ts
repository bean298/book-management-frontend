import type { Book } from "../types/book";
import { useSnackbar } from "../contexts/SnackbarContext";
import { useEffect, useState } from "react";
import type { Cart } from "../types/cart";
import { getUserCart } from "../services/cartService";

export function useAddToCart() {
  // Context
  const { showSnackbar } = useSnackbar();

  // Function to add to cart
  const addToCart = (book: Book, quantity: number) => {
    const isLoggedIn = Boolean(localStorage.getItem("access_token"));
    console.log(book, quantity);
    if (!isLoggedIn) {
      showSnackbar("Please sign in to add books to your cart.", "warning");
      return;
    }
  };

  return { addToCart };
}

export function useGetCart(enabled = true) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState("");

  useEffect(() => {
    // Dont call api if user not login
    if (!enabled) {
      setCart(null);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setCart(null);
    setError("");
    setLoading(true);

    // Call API get cart
    getUserCart(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCart(data);
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Can't load your cart.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [enabled]);

  return { cart, loading, error };
}
