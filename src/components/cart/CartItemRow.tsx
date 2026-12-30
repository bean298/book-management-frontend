import { Box, Button, IconButton, Stack, Typography } from "@mui/material";
import type { CartItems } from "../../types/cart";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import formatMoney from "../../utils/formatMoney";

interface CartItemRowProps {
  item: CartItems;
  onQuantityChange?: (cartItemId: string, quantity: number) => void;
  onRemove?: (cartItemId: string) => void;
}

export default function CartItemRow({
  item,
  onQuantityChange,
  onRemove,
}: CartItemRowProps) {
  return (
    // Detail of cart items
    <Box
      component="article"
      sx={{
        display: "flex",
        gap: { xs: 2, sm: 2.5 },
        py: 2.5,
        alignItems: "flex-start",
      }}
    >
      {/* Image */}
      <Box
        sx={{
          flexShrink: 0,
          width: { xs: 72, sm: 84 },
          aspectRatio: "3 / 4.4",
          borderRadius: 1,
          overflow: "hidden",
          bgcolor: "#f3f4f6",
          boxShadow: "0 10px 20px rgba(23, 47, 43, 0.18)",
        }}
      >
        <Box
          component="img"
          src={item.cover_image}
          alt={`Cover of ${item.book_title}`}
          loading="lazy"
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      </Box>

      {/* Information */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {/* Title */}
        <Typography
          sx={{
            color: "#1d2f47",
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: { xs: "1rem", sm: "1.1rem" },
            fontWeight: 600,
            lineHeight: 1.3,
          }}
        >
          {item.book_title}
        </Typography>

        {/* Description */}
        <Typography noWrap sx={{ mt: 0.5, color: "#7b8794", fontSize: 13.5 }}>
          {item.book_description}
        </Typography>

        <Box
          sx={{
            mt: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          {/* Quantity selector */}
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              border: "1px solid #e3e7ea",
              borderRadius: 1.5,
              bgcolor: "#ffffff",
            }}
          >
            {/* Decrease */}
            <IconButton
              size="small"
              aria-label={`Decrease quantity of ${item.book_title}`}
              disabled={item.quantity <= 1}
              onClick={() => onQuantityChange?.(item.id, item.quantity - 1)}
              sx={{ borderRadius: 0, px: 1 }}
            >
              <RemoveIcon sx={{ fontSize: 16 }} />
            </IconButton>

            {/* Quantity */}
            <Typography
              component="span"
              sx={{
                minWidth: 26,
                textAlign: "center",
                color: "#1d2f47",
                fontSize: 14,
                fontWeight: 600,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {item.quantity}
            </Typography>

            {/* Increase */}
            <IconButton
              size="small"
              aria-label={`Increase quantity of ${item.book_title}`}
              onClick={() => onQuantityChange?.(item.id, item.quantity + 1)}
              sx={{ borderRadius: 0, px: 1 }}
            >
              <AddIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>

          {/* Price + remove */}
          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <Typography
              sx={{
                color: "#1d2f47",
                fontSize: 15,
                fontWeight: 600,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatMoney(item.unit_price * item.quantity)}
            </Typography>

            <Button
              size="small"
              onClick={() => onRemove?.(item.id)}
              aria-label={`Remove ${item.book_title} from cart`}
              sx={{
                minWidth: 0,
                px: 0.5,
                textTransform: "none",
                fontSize: 13,
                color: "#8a94a3",
                "&:hover": { color: "#c0392b", bgcolor: "transparent" },
              }}
            >
              Remove
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
