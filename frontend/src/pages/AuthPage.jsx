import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api.js";

// One form component for both login and signup.
export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isSignup)
        await signup(form.username.trim(), form.email.trim(), form.password);
      else await login(form.email.trim(), form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
        bgcolor: "#f4f6fa",
      }}
    >
      <Paper
        elevation={0}
        component="form"
        onSubmit={submit}
        sx={{
          width: "100%",
          maxWidth: 400,
          p: 3.5,
          borderRadius: 4,
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 0.5 }}>
          {isSignup ? "Create your account" : "Welcome back"}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          {isSignup
            ? "Sign up to post, like and comment."
            : "Log in to post, like and comment."}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {isSignup && (
          <TextField
            label="Username"
            fullWidth
            required
            margin="dense"
            value={form.username}
            onChange={set("username")}
            autoComplete="username"
            helperText="3-20 characters: letters, numbers or underscore"
          />
        )}
        <TextField
          label="Email"
          type="email"
          fullWidth
          required
          margin="dense"
          value={form.email}
          onChange={set("email")}
          autoComplete="email"
        />
        <TextField
          label="Password"
          type={showPassword ? "text" : "password"}
          fullWidth
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((s) => !s)}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          required
          margin="dense"
          value={form.password}
          onChange={set("password")}
          autoComplete={isSignup ? "new-password" : "current-password"}
          helperText={isSignup ? "At least 6 characters" : " "}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={busy}
          sx={{ mt: 1.5, py: 1.2, borderRadius: 6 }}
        >
          {busy ? (
            <CircularProgress size={24} color="inherit" />
          ) : isSignup ? (
            "Sign up"
          ) : (
            "Log in"
          )}
        </Button>

        <Typography variant="body2" sx={{ mt: 2.5, textAlign: "center" }}>
          {isSignup ? "Already have an account? " : "Don't have an account? "}
          <RouterLink
            to={isSignup ? "/login" : "/signup"}
            style={{ color: "#1a73e8", fontWeight: 700 }}
          >
            {isSignup ? "Log in" : "Sign up"}
          </RouterLink>
        </Typography>
      </Paper>
    </Box>
  );
}
