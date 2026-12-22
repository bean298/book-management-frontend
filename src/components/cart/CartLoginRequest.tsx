import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

export default function CartLoginRequest() {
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
      {/* Box: Content */}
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
          <LockOutlinedIcon fontSize="medium" />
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
          Sign in to view your cart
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
          Your reading list and checkout details are saved to your account. Sign
          in to pick up where you left off.
        </Typography>

        {/* Login | View all books */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{
            mt: 3.5,
            justifyContent: "center",
          }}
        >
          <Button
            component={RouterLink}
            to="/login"
            variant="contained"
            sx={{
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
            Sign in
          </Button>

          <Button
            component={RouterLink}
            to="/books-list"
            variant="outlined"
            sx={{
              px: 3.5,
              py: 1.2,
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 1.5,
              color: "#4a5568",
              borderColor: "#d9d5cc",
              "&:hover": {
                borderColor: "#1f3148",
                bgcolor: "transparent",
              },
            }}
          >
            Browse books
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}
