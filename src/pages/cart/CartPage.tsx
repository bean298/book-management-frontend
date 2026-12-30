import { useAppSelector } from "../../store/hook";
import { selectStatus } from "../../store/auth/authSelectors";
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router";
import CartLoginRequest from "../../components/cart/CartLoginRequest";
import CartEmptyState from "../../components/cart/CartEmptyState";
import { useGetCart } from "../../hooks/useCart";
import CartItemsCard from "../../components/cart/CartItemCard";
import CartSummary from "../../components/cart/CartSummary";

export default function CartPage() {
  // State from redux
  const status = useAppSelector(selectStatus);
  const isAuthenticated = status === "authenticated";

  // Customer hook (only trigger when isAuthenticated)
  const { cart, loading, error } = useGetCart(isAuthenticated);

  const totalQuantity = cart?.total_quantity ?? 0;
  const items = cart?.cart_items ?? [];

  const subtotal = cart?.total_price ?? 0;
  const total = Math.max(0, subtotal);

  console.log(items);
  return (
    <Box
      sx={{
        bgcolor: "#faf9f6",
        minHeight: "calc(100vh - 56px)",
        py: { xs: 4, md: 6 },
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: { xs: 3, md: 4 } }}>
          {/* Title */}
          <Typography
            variant="overline"
            sx={{
              display: "block",
              color: "#bb8236",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2,
              lineHeight: 1.6,
            }}
          >
            YOUR READING LIST
          </Typography>

          {/* Subtitle and back to list */}
          <Box
            sx={{
              display: "flex",
              alignItems: { xs: "flex-start", sm: "flex-end" },
              justifyContent: "space-between",
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.5,
            }}
          >
            <Typography
              component="h1"
              sx={{
                color: "#1d2f47",
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: { xs: "2.2rem", sm: "2.7rem", md: "3rem" },
                fontWeight: 600,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
              }}
            >
              Shopping cart
            </Typography>

            <Box
              component={RouterLink}
              to="/books-list"
              sx={{
                color: "#4a5568",
                fontSize: 14,
                whiteSpace: "nowrap",
                flexShrink: 0,
                pb: { sm: 0.5 },
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              ← Continue shopping
            </Box>
          </Box>
        </Box>

        {/* Render UI base on isAuthenticated */}
        {!isAuthenticated ? (
          <CartLoginRequest />
        ) : loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : totalQuantity === 0 ? (
          // Component of cart empty
          <CartEmptyState />
        ) : (
          // Component of cart
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 360px" },
              gap: { xs: 3, md: 3.5 },
              alignItems: "start",
            }}
          >
            {/* Component: CartItemsCard */}
            <CartItemsCard items={items} />

            {/* Component: CartSummary */}
            <CartSummary subtotal={subtotal} total={total} />
          </Box>
        )}
      </Container>
    </Box>
  );
}
