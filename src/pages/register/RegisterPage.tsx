import { useState } from "react";
import {
  Box,
  Button,
  LinearProgress,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { ChangeEvent } from "react";
import PhoneInput from "react-phone-number-input";
import MuiPhoneInput from "../../components/auth/MuiPhoneInput";
import AuthLayout from "../../layouts/AuthLayout";
import PasswordField from "../../components/auth/PasswordField";
import { Link as RouterLink, useNavigate } from "react-router";
import "react-phone-number-input/style.css";

interface RegisterFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

type RegisterErrors = Partial<Record<keyof RegisterFormValues, string>>;

const initialValues: RegisterFormValues = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  // State
  const [values, setValues] = useState<RegisterFormValues>(initialValues);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // Handle change input
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    // Set values
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Set errors
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  return (
    <AuthLayout
      eyebrow="JOIN THE READING ROOM"
      heading="Make room for your next favorite."
      description="Create an account to save books, track orders, and keep your reading list close."
      note="A thoughtful collection, delivered to you."
    >
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 2,
          color: "#b9785b",
        }}
      >
        GET STARTED
      </Typography>

      <Typography component="h2" sx={{ mt: 1, fontSize: 28, fontWeight: 700 }}>
        Create account
      </Typography>

      <Typography
        sx={{ mt: 0.5, mb: 3, color: "text.secondary", fontSize: 14 }}
      >
        A few details, then you&apos;re in.
      </Typography>

      {/* Register form */}
      <Box component="form" noValidate>
        <Stack spacing={2}>
          {/* Full name */}
          <TextField
            label="Full name"
            placeholder="Your name"
            size="small"
            fullWidth
            value={values.name}
            onChange={handleChange}
            error={Boolean(errors.name)}
            helperText={errors.name}
            disabled={submitting}
          />

          {/* Email */}
          <TextField
            label="Email address"
            placeholder="you@example.com"
            type="email"
            size="small"
            fullWidth
            value={values.email}
            onChange={handleChange}
            error={Boolean(errors.email)}
            helperText={errors.email}
            disabled={submitting}
          />

          {/* Phone */}
          <PhoneInput
            international
            defaultCountry="VN"
            onChange={() => handleChange}
            inputComponent={MuiPhoneInput}
            numberInputProps={{
              label: "Phone number",
            }}
          />

          {/* Password */}
          <PasswordField
            label="Password"
            placeholder="At least 8 characters"
            size="small"
            fullWidth
            value={values.password}
            onChange={handleChange}
            error={Boolean(errors.password)}
            helperText={errors.password}
            disabled={submitting}
          />

          {/* Confirm password */}
          <PasswordField
            label="Confirm password"
            placeholder="Re-enter your password"
            size="small"
            fullWidth
            name="confirmPassword"
            value={values.confirmPassword}
            onChange={handleChange}
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword}
            disabled={submitting}
          />
        </Stack>

        {submitting && <LinearProgress sx={{ mt: 2, borderRadius: 1 }} />}

        {/* BTN register */}
        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={submitting}
          sx={{
            mt: 2.5,
            py: 1.2,
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 1.5,
            bgcolor: "#263244",
            "&:hover": { bgcolor: "#1b2b43" },
          }}
        >
          Create account
        </Button>
      </Box>

      {/* Nav to login page */}
      <Typography sx={{ mt: 3, fontSize: 14, color: "text.secondary" }}>
        Already have an account?{" "}
        <Link component={RouterLink} to="/login" underline="hover">
          Sign in
        </Link>
      </Typography>
    </AuthLayout>
  );
}
