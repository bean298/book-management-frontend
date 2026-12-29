import { Box, Button, Paper, Typography } from "@mui/material";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { Link as RouterLink } from "react-router";

export default function CartEmptyState() {
  return (
    <Paper
      elevation={0}
      sx={{
        bgcolor: "#ffffff",
        border: "1px solid #efede8",
        borderRadius: 3,
        boxShadow: "0 8px 24px rgba(16, 24, 40, 0.04)",
      }}
    >
      {/* Content */}
      <Box
        sx={{
          maxWidth: 460,
          mx: "auto",
          px: 2,
          py: { xs: 6, md: 9 },
          textAlign: "center",
        }}
      >
        {/* Icon */}
        <Box
          sx={{
            width: 64,
            height: 64,
            mx: "auto",
            display: "grid",
            placeItems: "center",
            borderRadius: "50%",
            bgcolor: "#f5f1e8",
            color: "#bb8236",
          }}
        >
          <ShoppingCartOutlinedIcon fontSize="medium" />
        </Box>

        {/* Title */}
        <Typography
          component="h2"
          sx={{
            mt: 2.5,
            color: "#1d2f47",
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: { xs: "1.5rem", sm: "1.75rem" },
            fontWeight: 600,
          }}
        >
          Your cart is empty
        </Typography>

        {/* Subtitle */}
        <Typography
          sx={{
            mt: 1,
            color: "#7b8794",
            fontSize: 14.5,
            lineHeight: 1.7,
          }}
        >
          Looks like you haven&apos;t added any books yet. Explore the
          collection and find your next read.
        </Typography>

        {/* BTN */}
        <Button
          component={RouterLink}
          to="/books-list"
          variant="contained"
          sx={{
            mt: 3.5,
            px: 3.5,
            py: 1.2,
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 1.5,
            bgcolor: "#1f3148",
            boxShadow: "none",
            "&:hover": { bgcolor: "#16263a", boxShadow: "none" },
          }}
        >
          Browse books
        </Button>
      </Box>
    </Paper>
  );
}
