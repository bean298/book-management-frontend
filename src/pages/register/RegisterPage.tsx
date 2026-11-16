import { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { ChangeEvent, SubmitEvent } from "react";
import PhoneInput from "react-phone-number-input";
import MuiPhoneInput from "../../components/auth/MuiPhoneInput";
import AuthLayout from "../../layouts/AuthLayout";
import PasswordField from "../../components/auth/PasswordField";
import { Link as RouterLink, useNavigate } from "react-router";
import "react-phone-number-input/style.css";
import {
  isNotEmpty,
  isValidEmail,
  isValidPassword,
  isValidPhone,
} from "../../utils/validators";
import { register } from "../../services/authService";
import { useSnackbar } from "../../contexts/SnackbarContext";

interface RegisterFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

// Partial: TypeScript utility type to make all properties of object type into optional
// Record: TypeScript utility type to create an object type with keys and value
type RegisterErrors = Partial<Record<keyof RegisterFormValues, string>>;

const initialValues: RegisterFormValues = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const navigate = useNavigate();

  // Context
  const { showSnackbar } = useSnackbar();

  // State
  const [values, setValues] = useState<RegisterFormValues>(initialValues);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // Logic Password Strength
  // 4 conditions
  // Return number of true conditions
  const passwordStrength = [
    //Length
    values.password.length >= 6,
    // A->Z, a->z
    /[A-Z]/.test(values.password) && /[a-z]/.test(values.password),
    // 0->9
    /\d/.test(values.password),
    // Speacial character
    /[^A-Za-z0-9]/.test(values.password),
  ].filter(Boolean).length;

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

  // Validate fields
  const validate = (): RegisterErrors => {
    const nextErrors: RegisterErrors = {};

    if (!isNotEmpty(values.name)) {
      nextErrors.name = "Full name is required.";
    } else if (values.name.trim().length < 2) {
      nextErrors.name = "Full name must be at least 2 characters.";
    }

    if (!isNotEmpty(values.email)) {
      nextErrors.email = "Email address is required.";
    } else if (!isValidEmail(values.email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!isNotEmpty(values.phone)) {
      nextErrors.phone = "Phone number is required.";
    } else if (!isValidPhone(values.phone)) {
      nextErrors.phone = "Only Vietnamese phone numbers (+84) are supported.";
    }

    if (!isNotEmpty(values.password)) {
      nextErrors.password = "Password is required.";
    } else if (!isValidPassword(values.password)) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (!isNotEmpty(values.confirmPassword)) {
      nextErrors.confirmPassword = "Confirm password is required.";
    } else if (values.confirmPassword !== values.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    return nextErrors;
  };

  // Handle submit form
  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Avoid double submit
    if (submitting) return;

    // Validate fields
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      setSubmitting(true);

      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone,
        password: values.password,
      });

      showSnackbar("Register account success!", "success");

      navigate("/login");
    } catch (error) {
      let message = "Registration failed, please try again!";

      if (error instanceof TypeError) {
        message =
          "Cannot reach the server. Please check your connection and try again.";
      } else if (error instanceof Error && error.message) {
        message = error.message;
      }

      showSnackbar(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  // console.log(values);
  // console.log(errors);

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
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <Stack spacing={2}>
          {/* Full name */}
          <TextField
            name="name"
            label="Full name"
            placeholder="Your name"
            size="small"
            fullWidth
            value={values.name}
            onChange={handleChange}
            error={Boolean(errors.name)}
            helperText={errors.name || " "}
            disabled={submitting}
          />

          {/* Email */}
          <TextField
            name="email"
            label="Email address"
            placeholder="you@example.com"
            type="email"
            size="small"
            fullWidth
            value={values.email}
            onChange={handleChange}
            error={Boolean(errors.email)}
            helperText={errors.email || " "}
            disabled={submitting}
          />

          {/* Phone */}
          <PhoneInput
            name="phone"
            international
            countries={["VN"]}
            defaultCountry="VN"
            value={values.phone}
            onChange={(phone) => {
              setValues((prev) => ({ ...prev, phone: phone ?? "" }));
              setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            inputComponent={MuiPhoneInput}
            numberInputProps={{
              label: "Phone number",
              error: Boolean(errors.phone),
              helperText: errors.phone || " ",
              disabled: submitting,
            }}
          />
          {/* Password */}
          <PasswordField
            name="password"
            label="Password"
            placeholder="At least 6 characters"
            size="small"
            fullWidth
            value={values.password}
            onChange={handleChange}
            error={Boolean(errors.password)}
            helperText={errors.password || " "}
            disabled={submitting}
          />

          {/* Password Strength Indicator */}
          {values.password && (
            <Box>
              <LinearProgress
                variant="determinate"
                value={passwordStrength * 25} //Value
                color={
                  passwordStrength <= 1
                    ? "error"
                    : passwordStrength <= 2
                      ? "warning"
                      : "success"
                }
                sx={{ height: 5, borderRadius: 2 }}
              />

              <Typography
                sx={{ mt: 0.5, fontSize: 12, color: "text.secondary" }}
              >
                {passwordStrength <= 1
                  ? "Weak"
                  : passwordStrength === 2
                    ? "Fair"
                    : passwordStrength === 3
                      ? "Good"
                      : "Strong"}{" "}
                password
              </Typography>
            </Box>
          )}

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
            helperText={errors.confirmPassword || " "}
            disabled={submitting}
          />
        </Stack>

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
          {submitting ? (
            <Stack direction="row" spacing={1}>
              <CircularProgress size={18} color="inherit" />
              <span>Creating…</span>
            </Stack>
          ) : (
            "Create account"
          )}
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
