import { Box, Divider, Paper } from "@mui/material";
import type { CartItems } from "../../types/cart";
import CartItemRow from "./CartItemRow";

interface CartItemsCardProps {
  items: CartItems[];
  onQuantityChange?: (cartItemId: string, quantity: number) => void;
  onRemove?: (cartItemId: string) => void;
}

export default function CartItemsCard({
  items,
  onQuantityChange,
  onRemove,
}: CartItemsCardProps) {
  return (
    // Card
    <Paper
      elevation={0}
      sx={{
        bgcolor: "#ffffff",
        border: "1px solid #efede8",
        borderRadius: 3,
        boxShadow: "0 8px 24px rgba(16, 24, 40, 0.04)",
        px: { xs: 2, sm: 3 },
        py: { xs: 1, sm: 1.5 },
      }}
    >
      {/* Call component CartItemRow */}
      {items?.map((item, index) => (
        <Box key={item.id}>
          <CartItemRow
            item={item}
            onQuantityChange={onQuantityChange}
            onRemove={onRemove}
          />

          {index < items.length - 1 && (
            <Divider sx={{ borderColor: "#efede8" }} />
          )}
        </Box>
      ))}
    </Paper>
  );
}
