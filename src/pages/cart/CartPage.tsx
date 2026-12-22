import { useAppSelector } from "../../store/hook";
import { selectStatus } from "../../store/auth/authSelectors";
import { Box, Container, Typography } from "@mui/material";
import { Link as RouterLink, NavLink, useNavigate } from "react-router";
import CartLoginRequest from "../../components/cart/CartLoginRequest";

export default function CartPage() {
  // State from redux
  const status = useAppSelector(selectStatus);
  const isAuthenticated = status === "authenticated";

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
              }}
            >
              ← Continue shopping
            </Box>
          </Box>
        </Box>

        {/* Render UI base on isAuthenticated */}
        {!isAuthenticated ? (
          <CartLoginRequest />
        ) : (
          <Box
            sx={{
              bgcolor: "#ffffff",
              border: "1px solid #efede8",
              borderRadius: 3,
              p: 4,
              textAlign: "center",
              color: "#7b8794",
            }}
          >
            Cart UI for logged-in user will be added in the next step.
          </Box>
        )}
      </Container>
    </Box>
  );
}
