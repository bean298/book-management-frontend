export interface AddToCartPayload {
  book_id: string;
  quantity: number;
}

export interface Cart {
  id: string;
  user_id: string;
  total_quantity: number;
  total_price: number;
  cart_items: CartItems[];
}

export interface CartItems {
  cart_id: string;
  id: string;
  book_id: string;
  quantity: number;
  unit_price: number;
  book_title: string;
  book_description: string;
  cover_image: string;
}
