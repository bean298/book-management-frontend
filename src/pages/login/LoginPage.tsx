import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import {
  Box,
  Button,
  Divider,
  Link,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router";
import AuthLayout from "../../layouts/AuthLayout";
import FacebookIcon from "@mui/icons-material/Facebook";
import PasswordField from "../../components/auth/PasswordField";
import { useSnackbar } from "../../contexts/SnackbarContext";
import { useAppDispatch, useAppSelector } from "../../store/hook";
import { selectError, selectStatus } from "../../store/auth/authSelectors";
import { useEffect } from "react";
import { loginThunk } from "../../store/auth/authThunks";

interface LoginFormValues {
  email: string;
  password: string;
}

// Partial: TypeScript utility type to make all properties of object type into optional
// Record: TypeScript utility type to create an object type with keys and value
type LoginErrors = Partial<Record<keyof LoginFormValues, string>>;

const initialValues: LoginFormValues = { email: "", password: "" };

export default function LoginPage() {
  const navigate = useNavigate();

  // Context
  const { showSnackbar } = useSnackbar();

  // State
  const [values, setValues] = useState<LoginFormValues>(initialValues);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // Redux state
  const dispatch = useAppDispatch();
  const error = useAppSelector(selectError);
  const status = useAppSelector(selectStatus);

  // Checking error from server
  useEffect(() => {
    if (error) {
      showSnackbar(error, "error");
    }
  }, [error, showSnackbar]);

  // Avoid user is authenticated come to login page
  useEffect(() => {
    if (status === "authenticated") {
      navigate("/", { replace: true });
      showSnackbar("You are already logged in.", "info");
    }
  }, [status, navigate, showSnackbar]);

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

    setSubmitting(true);

    try {
      // Dispatch call loginThunk and change the user state
      await dispatch(
        loginThunk({
          email: values.email.trim(),
          password: values.password.trim(),
        }),
      ).unwrap();

      showSnackbar("Login success, welcome to Book Store", "success");

      navigate("/");
    } catch (err) {
      const message = typeof err === "string" ? err : "Login failed.";
      showSnackbar(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="GOOD TO SEE YOU AGAIN"
      heading="Every book opens a new world."
      description="Find your next favorite among stories of love, knowledge, and history."
      note="Read what moves you."
    >
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 2,
          color: "#b9785b",
        }}
      >
        SIGN IN
      </Typography>

      <Typography component="h2" sx={{ mt: 1, fontSize: 28, fontWeight: 700 }}>
        Welcome back
      </Typography>

      <Typography
        sx={{ mt: 0.5, mb: 3, fontSize: 14, color: "text.secondary" }}
      >
        Sign in to explore your books and manage your account.
      </Typography>

      {/* Login Form */}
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
          />

          {/* Password */}
          <PasswordField
            name="password"
            label="Password"
            placeholder="Enter your password"
            fullWidth
            value={values.password}
            error={Boolean(errors.password)}
            helperText={errors.password}
            onChange={handleChange}
          />

          {/* Reset pass */}
          <Link
            component={RouterLink}
            to="/forgot-password"
            underline="hover"
            sx={{ fontSize: 13 }}
          >
            Forgot password?
          </Link>
        </Stack>

        {/* BTN signin */}
        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{
            mt: 2.5,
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
            <Stack direction="row" spacing={1}>
              <CircularProgress size={18} color="inherit" />
              <span>Login…</span>
            </Stack>
          ) : (
            "Sign in"
          )}
        </Button>

        {/* Divider */}
        <Divider sx={{ my: 3, fontSize: 13, color: "text.secondary" }}>
          or continue with
        </Divider>

        {/* BTN FB */}
        <Button
          variant="outlined"
          fullWidth
          startIcon={<FacebookIcon sx={{ color: "#1877F2" }} />}
          sx={{
            py: 1,
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 1.5,
            borderColor: "divider",
            color: "text.primary",
          }}
        >
          Facebook
        </Button>
      </Box>

      {/* Nav to register page */}
      <Typography sx={{ mt: 3, fontSize: 14, color: "text.secondary" }}>
        New to BookStore ? {""}
        <Link component={RouterLink} to="/register" underline="hover">
          Create an account
        </Link>
      </Typography>
    </AuthLayout>
  );
}
