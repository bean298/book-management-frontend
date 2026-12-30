import { Button, Divider, Paper, Stack, Typography } from "@mui/material";
import { useSnackbar } from "../../contexts/SnackbarContext";
import formatMoney from "../../utils/formatMoney";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

interface CartSummaryProps {
  subtotal: number;
  total: number;
}

export default function CartSummary({ subtotal, total }: CartSummaryProps) {
  const { showSnackbar } = useSnackbar();

  return (
    // Card
    <Paper
      elevation={0}
      sx={{
        bgcolor: "#ffffff",
        border: "1px solid #efede8",
        borderRadius: 3,
        boxShadow: "0 8px 24px rgba(16, 24, 40, 0.04)",
        p: { xs: 2.5, sm: 3 },
        position: { md: "sticky" },
        top: { md: 80 },
      }}
    >
      {/* Title */}
      <Typography
        component="h2"
        sx={{
          color: "#1d2f47",
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: "1.35rem",
          fontWeight: 600,
        }}
      >
        Order summary
      </Typography>

      {/* Summary total */}
      <Stack spacing={1.5} sx={{ mt: 2.5 }}>
        <SummaryRow label="Subtotal" value={formatMoney(subtotal)} />
      </Stack>

      <Divider sx={{ my: 2.5, borderColor: "#ece7df" }} />

      {/* Total price */}
      <Stack
        direction="row"
        sx={{ alignItems: "baseline", justifyContent: "space-between" }}
      >
        <Typography
          sx={{ color: "#1d2f47", fontSize: "1rem", fontWeight: 700 }}
        >
          Total
        </Typography>
        <Typography
          sx={{
            color: "#1d2f47",
            fontSize: "1.35rem",
            fontWeight: 400,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatMoney(total)}
        </Typography>
      </Stack>

      {/* Button checkout */}
      <Button
        variant="contained"
        fullWidth
        endIcon={<ArrowForwardRoundedIcon />}
        onClick={() => showSnackbar("Checkout is not available yet.", "info")}
        sx={{
          mt: 3,
          py: 1.4,
          bgcolor: "#1f3148",
          color: "#ffffff",
          textTransform: "none",
          fontWeight: 600,
          borderRadius: 1.5,
          boxShadow: "none",
          "&:hover": { bgcolor: "#16263a", boxShadow: "none" },
        }}
      >
        Proceed to checkout
      </Button>
    </Paper>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack
      direction="row"
      sx={{ alignItems: "center", justifyContent: "space-between" }}
    >
      <Typography sx={{ color: "#7b8794", fontSize: 14 }}>{label}</Typography>
      <Typography
        sx={{
          color: "#2c4058",
          fontSize: 14,
          fontWeight: 500,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
}
