import {
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import formatMoney from "../../../utils/formatMoney";

export interface PriceRange {
  id: string;
  min: number;
  max: number;
  text: string;
}

export const PRICE_RANGES: PriceRange[] = [
  {
    id: "under_100",
    min: 0,
    max: 100_000,
    text: `< ${formatMoney(100_000)}`,
  },
  {
    id: "100_200",
    min: 100_000,
    max: 200_000,
    text: `${formatMoney(100_000)} - ${formatMoney(200_000)}`,
  },
  {
    id: "200_300",
    min: 200_000,
    max: 300_000,
    text: `${formatMoney(200_000)} - ${formatMoney(300_000)}`,
  },
  {
    id: "300_500",
    min: 300_000,
    max: 500_000,
    text: `${formatMoney(300_000)} - ${formatMoney(500_000)}`,
  },
  {
    id: "over_500",
    min: 500_000,
    max: Infinity,
    text: `> ${formatMoney(500_000)}`,
  },
];

interface BookFilterProps {
  value: string;
  onChange: (rangeId: string) => void;
  onClear: () => void;
}

export default function BookFilter({
  value,
  onChange,
  onClear,
}: BookFilterProps) {
  return (
    <Paper
      component="aside"
      variant="outlined"
      sx={{ p: 2.5, borderRadius: 3 }}
    >
      {/* Stack filter */}
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Title & Button */}
        <Typography sx={{ fontWeight: 700 }}>Filters</Typography>

        {value !== "" && (
          <Button size="small" onClick={onClear}>
            Clear
          </Button>
        )}
      </Stack>

      {/* Price dropdown */}
      <TextField
        select
        fullWidth
        size="small"
        label="Price range"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        sx={{ mt: 2 }}
      >
        <MenuItem value="">All prices</MenuItem>

        {PRICE_RANGES.map((range) => (
          <MenuItem key={range.id} value={range.id}>
            {range.text}
          </MenuItem>
        ))}
      </TextField>
    </Paper>
  );
}
