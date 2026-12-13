import {
  Box,
  Button,
  CircularProgress,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AuthLayout from "../../layouts/AuthLayout";
import { useSnackbar } from "../../contexts/SnackbarContext";
import { useState, type ChangeEvent, type SubmitEvent } from "react";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import { Link as RouterLink } from "react-router";
import { isNotEmpty, isValidEmail } from "../../utils/validators";
import { requestPasswordReset } from "../../services/authService";

const RESEND_COOLDOWN = 60;

interface ForgotPasswordFormValues {
  email: string;
}

// Partial: make all properties of object type into optional
// Record: create an object type with keys and value
type ForgotPasswordErrors = Partial<
  Record<keyof ForgotPasswordFormValues, string>
>;

const initialValues: ForgotPasswordFormValues = { email: "" };

export default function ForgotPasswordPage() {
  // Context
  const { showSnackbar } = useSnackbar();

  // State
  const [values, setValues] = useState<ForgotPasswordFormValues>(initialValues);
  const [errors, setErrors] = useState<ForgotPasswordErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  // Validate fields
  const validate = (): ForgotPasswordErrors => {
    const nextErrors: ForgotPasswordErrors = {};
    const email = values.email.trim();

    if (!isNotEmpty(email)) {
      nextErrors.email = "Email address is required.";
    } else if (!isValidEmail(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    return nextErrors;
  };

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

  // Handle submit email
  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Avoid double submit
    if (submitting) return;
    setSubmitting(true);

    // Check error
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Call sendResetLink to sent email
    await sendResetLink(values.email.trim());
  };

  // Handle send link reset
  const sendResetLink = async (email: string) => {
    if (submitting) return;

    try {
      setSubmitting(true);

      // Call API request reset password
      await requestPasswordReset({ email });

      setSentEmail(email);
      setCooldown(RESEND_COOLDOWN);
      showSnackbar("Reset link sent. Please check your inbox.", "success");
    } catch (error) {
      let message = "Cannot send reset link, please try again!";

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

  return (
    <AuthLayout
      eyebrow="ACCOUNT RECOVERY"
      heading="Lost the page? Start a new chapter."
      description="Tell us the email linked to your account and we will send you a link to set a new password."
      note="A few steps, and you're back to reading."
    >
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 2,
          color: "#b9785b",
        }}
      >
        RESET PASSWORD
      </Typography>

      {sentEmail ? (
        // Status sent mail
        <Box sx={{ textAlign: "center", py: 2 }}>
          {/* Icon */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              mx: "auto",
              mb: 2.5,
              borderRadius: "50%",
              bgcolor: "rgba(185, 120, 91, 0.12)",
              color: "#b9785b",
            }}
          >
            <MarkEmailReadOutlinedIcon fontSize="large" />
          </Box>

          <Typography component="h2" sx={{ fontSize: 24, fontWeight: 700 }}>
            Check your inbox
          </Typography>

          <Typography
            sx={{ mt: 1, mb: 1, fontSize: 14, color: "text.secondary" }}
          >
            We sent a reset link to{" "}
            <Box
              component="span"
              sx={{ fontWeight: 600, color: "text.primary" }}
            >
              {sentEmail}
            </Box>
            .
          </Typography>

          <Typography sx={{ fontSize: 13, color: "text.secondary", mb: 3 }}>
            The link expires in 10 minutes. Remember to check your{" "}
            <Link
              href="https://mail.google.com/mail/u/0/#inbox"
              target="_blank"
              rel="noopener noreferrer"
              underline="hover"
              color="primary"
            >
              inbox
            </Link>{" "}
            or spam folder.
          </Typography>

          {/* Stack button */}
          <Stack spacing={1.5}>
            <Button
              variant="outlined"
              fullWidth
              disabled={cooldown > 0 || submitting}
              onClick={() => sendResetLink(sentEmail)}
              sx={{
                py: 1.1,
                textTransform: "none",
                fontWeight: 600,
                borderRadius: 1.5,
                borderColor: "#d8cdc4",
                color: "#8a6a57",
                "&:hover": {
                  borderColor: "#b9785b",
                  bgcolor: "rgba(185,120,91,0.06)",
                },
              }}
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend link"}
            </Button>

            <Link
              component={RouterLink}
              to="/login"
              underline="hover"
              sx={{ fontSize: 13 }}
            >
              Back to sign in
            </Link>
          </Stack>
        </Box>
      ) : (
        <>
          {/* Status: Enter email */}
          <Typography
            component="h2"
            sx={{ mt: 1, fontSize: 28, fontWeight: 700 }}
          >
            Forgot your password?
          </Typography>

          <Typography
            sx={{ mt: 0.5, mb: 3, fontSize: 14, color: "text.secondary" }}
          >
            Enter your email address and we'll send you a reset link.
          </Typography>

          {/* Form enter email */}
          <Box component="form" noValidate onSubmit={handleSubmit}>
            <Stack spacing={2}>
              {/* Email */}
              <TextField
                name="email"
                label="Email address"
                placeholder="you@example.com"
                type="email"
                size="small"
                fullWidth
                value={values.email}
                error={Boolean(errors.email)}
                helperText={errors.email}
                onChange={handleChange}
                disabled={submitting}
              />

              {/* Buttn submit */}
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={submitting}
                sx={{
                  mt: 0.5,
                  py: 1.2,
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: 1.5,
                  color: "#ffffff",
                  bgcolor: "#B9785B",
                  boxShadow: "0 3px 8px rgba(185, 120, 91, 0.2)",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    bgcolor: "#A9684D",
                    boxShadow: "0 5px 14px rgba(185, 120, 91, 0.3)",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                {submitting ? (
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                  >
                    <CircularProgress size={18} color="inherit" />
                    <span>Sending...</span>
                  </Stack>
                ) : (
                  "Send reset link"
                )}
              </Button>

              <Link
                component={RouterLink}
                to="/login"
                underline="hover"
                sx={{ fontSize: 13 }}
              >
                Back to sign in
              </Link>
            </Stack>
          </Box>
        </>
      )}
    </AuthLayout>
  );
}
