import type { Book } from "../types/book";
import { useSnackbar } from "../contexts/SnackbarContext";

export function useAddToCart() {
  // Context
  const { showSnackbar } = useSnackbar();

  // Function to add to cart
  const addToCart = (book: Book, quantity: number) => {
    const isLoggedIn = Boolean(localStorage.getItem("access_token"));

    if (!isLoggedIn) {
      showSnackbar("Please sign in to add books to your cart.", "warning");
      return;
    }
  };

  return { addToCart };
}
