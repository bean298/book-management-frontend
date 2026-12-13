import {
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import AuthLayout from "../../layouts/AuthLayout";
import { useNavigate, useSearchParams } from "react-router";
import { useSnackbar } from "../../contexts/SnackbarContext";
import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { Link as RouterLink } from "react-router";
import LinkOffOutlinedIcon from "@mui/icons-material/LinkOffOutlined";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import PasswordField from "../../components/auth/PasswordField";
import { checkPasswordStrength } from "../../utils/passwordStrength";
import { isNotEmpty, isValidPassword } from "../../utils/validators";
import { resetPassword } from "../../services/authService";

interface ResetPasswordFormValues {
  newPassword: string;
  confirmPassword: string;
}

type ResetPasswordErrors = Partial<
  Record<keyof ResetPasswordFormValues, string>
>;

const initialValues: ResetPasswordFormValues = {
  newPassword: "",
  confirmPassword: "",
};

type ResetStatus = "form" | "invalid" | "success";

export default function ResetPasswordPage() {
  const navigate = useNavigate();

  // Params
  const [searchParams] = useSearchParams();

  // Context
  const { showSnackbar } = useSnackbar();

  // Read token from URL
  const [resetToken] = useState(() => searchParams.get("token") ?? "");

  // State
  const [status, setStatus] = useState<ResetStatus>(
    resetToken ? "form" : "invalid",
  );
  const [values, setValues] = useState<ResetPasswordFormValues>(initialValues);
  const [errors, setErrors] = useState<ResetPasswordErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // Check password strength
  const passwordStrength = checkPasswordStrength(values.newPassword);

  // Validate fields
  const validate = (): ResetPasswordErrors => {
    const nextErrors: ResetPasswordErrors = {};

    if (!isNotEmpty(values.newPassword)) {
      nextErrors.newPassword = "Password is required.";
    } else if (!isValidPassword(values.newPassword)) {
      nextErrors.newPassword = "Password must be at least 6 characters.";
    }

    if (!isNotEmpty(values.confirmPassword)) {
      nextErrors.confirmPassword = "Confirm password is required.";
    } else if (values.confirmPassword !== values.newPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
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

      // Call api reset password
      await resetPassword({
        reset_token: resetToken,
        new_password: values.newPassword,
      });

      setStatus("success");
      showSnackbar("Password updated successfully.", "success");
    } catch (error) {
      let message = "Reset failed, please try again!";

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

  console.log(values);
  console.log(errors);
  return (
    <AuthLayout
      eyebrow="A FRESH START"
      heading="A new password, a new chapter."
      description="Set a password you haven't used before and keep your reading list safe."
      note="Your books are waiting."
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

      {status == "invalid" && (
        // Missing / Expired token
        <Box sx={{ textAlign: "center", py: 2 }}>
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
              bgcolor: "rgba(220, 38, 38, 0.1)",
              color: "#dc2626",
            }}
          >
            <LinkOffOutlinedIcon fontSize="large" />
          </Box>

          <Typography component="h2" sx={{ fontSize: 24, fontWeight: 700 }}>
            Link is invalid or expired
          </Typography>

          <Typography
            sx={{ mt: 1, mb: 3, fontSize: 14, color: "text.secondary" }}
          >
            Reset links can only be used once and expire after 10 minutes.
            Please request a new one.
          </Typography>

          <Button
            component={RouterLink}
            to="/forgot-password"
            variant="contained"
            fullWidth
            sx={{
              py: 1.2,
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 1.5,
              color: "#ffffff",
              bgcolor: "#B9785B",
              "&:hover": { bgcolor: "#A9684D" },
            }}
          >
            Request a new link
          </Button>

          <Link
            component={RouterLink}
            to="/login"
            underline="hover"
            sx={{ display: "inline-block", mt: 2, fontSize: 13 }}
          >
            Back to sign in
          </Link>
        </Box>
      )}

      {status === "success" && (
        // Reset password success
        <Box sx={{ textAlign: "center", py: 2 }}>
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
              bgcolor: "rgba(22, 163, 74, 0.12)",
              color: "#16a34a",
            }}
          >
            <TaskAltOutlinedIcon fontSize="large" />
          </Box>

          <Typography component="h2" sx={{ fontSize: 24, fontWeight: 700 }}>
            Password updated
          </Typography>

          <Typography
            sx={{ mt: 1, mb: 3, fontSize: 14, color: "text.secondary" }}
          >
            All other sessions were signed out for your security. Sign in with
            your new password.
          </Typography>

          <Button
            variant="contained"
            fullWidth
            onClick={() => navigate("/login", { replace: true })}
            sx={{
              py: 1.2,
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 1.5,
              color: "#ffffff",
              bgcolor: "#B9785B",
              "&:hover": { bgcolor: "#A9684D" },
            }}
          >
            Sign in
          </Button>
        </Box>
      )}

      {status === "form" && (
        // Form enter new password
        <>
          <Typography
            component="h2"
            sx={{ mt: 1, fontSize: 28, fontWeight: 700 }}
          >
            Set a new password
          </Typography>

          <Typography
            sx={{ mt: 0.5, mb: 3, fontSize: 14, color: "text.secondary" }}
          >
            Choose a strong password you haven't used before.
          </Typography>

          <Box component="form" noValidate onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <Box>
                {/* Password */}
                <PasswordField
                  name="newPassword"
                  label="New password"
                  placeholder="Enter your new password"
                  size="small"
                  fullWidth
                  value={values.newPassword}
                  error={Boolean(errors.newPassword)}
                  helperText={errors.newPassword}
                  onChange={handleChange}
                  disabled={submitting}
                />

                {values.newPassword.length > 0 && (
                  <Box sx={{ mt: 2 }}>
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
                  name="confirmPassword"
                  label="Confirm new password"
                  placeholder="Re-enter your new password"
                  size="small"
                  fullWidth
                  value={values.confirmPassword}
                  error={Boolean(errors.confirmPassword)}
                  helperText={errors.confirmPassword}
                  onChange={handleChange}
                  disabled={submitting}
                  sx={{ mt: 2 }}
                />

                {/* BTN submit */}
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
                      <span>Updating...</span>
                    </Stack>
                  ) : (
                    "Update password"
                  )}
                </Button>

                <Link
                  component={RouterLink}
                  to="/login"
                  underline="hover"
                  sx={{ fontSize: 13, textAlign: "center" }}
                >
                  Back to sign in
                </Link>
              </Box>
            </Stack>
          </Box>
        </>
      )}
    </AuthLayout>
  );
}
