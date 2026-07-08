import { useState } from "react";
import {
  Container,
  Grid,
  Box,
  Typography,
  TextField,
  Button,
  Link,
  InputAdornment,
} from "@mui/material";
import { AccountCircleIcon, LockIcon } from "../utils/icons";
import { useNavigate } from "react-router-dom";
import URLS from "../utils/constant";
import HttpRequests from "../utils/HttpRequests";
import logo from "../assests/images/myPicturGalleryIcon.png"
import "../pages/Auth/Auth.css";

/* ─── Main Component ─── */
const AuthPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [referralCode, setReferralCode] = useState("");

  const handleLogin = async () => {
    setError("");
    try {
      const request = new HttpRequests();
      const response = await request.post(URLS.login, { email, password });
      if (response?.status === 200 && response?.data?.token && response?.data?.user) {
        await request.saveUserSession(response.data.token, response.data.user);
        window.dispatchEvent(new Event("auth-change"));
        if (response.data.subscribed) {
          navigate("/events");
        } else {
          navigate("/usersubscription");
        }
      } else {
        setError("Invalid login response. Please try again.");
      }
    } catch (err) {
      if (err?.errors) setError(err?.errors[0].msg);
      else if (err.status === 400) setError(err.error);
      else if (err.status === 500) setError(err.message || "Internal server error. Please try again later.");
      else setError(err.message || "Login failed. Please try again.");
    }
  };

  const handleRegister = async () => {
    setError("");
    if (password !== confirmPassword) { setError("Passwords do not match!"); return; }
    try {
      const request = new HttpRequests();
      const response = await request.post(URLS.register, { email, password, referral_code: referralCode });
      if (response?.status === 200 && response?.data?.token && response?.data?.user) {
        await request.saveUserSession(response.data.token, response.data.user);
        navigate("/usersubscription");
      } else {
        setError(response?.error || "Registration failed. Please try again.");
      }
    } catch (err) {
      console.error("Registration Error:", err);
      if (err?.errors) setError(err?.errors[0].msg);
      else if (err.status === 400) setError(err.error);
      else setError("Registration failed. Please try again");
    }
  };

  const handleSubmit = () => { isRegister ? handleRegister() : handleLogin(); };

  const handleToggle = () => {
    setIsRegister((prev) => !prev);
    setEmail(""); setPassword(""); setConfirmPassword(""); setError(""); setReferralCode("");
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        px: { xs: 3, sm: 5, md: 6 },
        py: { xs: 3, md: 2 },
        background: '#ffff',
        position: "relative",
      }}
    >
      {/* Subtle noise texture layer */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          opacity: 0.5,
          pointerEvents: "none",
        }}
      />

      <Box sx={{ width: "100%", maxWidth: 380,  maxHeight: "100%", position: "relative" }}>
        {/* Logo mark */}
        <Box className="auth-fade-up" sx={{ mb: 2, display: "flex", alignItems: "center", gap: 0.5 }}>
          <Box
            sx={{
              width: 70,
              height: 70,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img src={logo} alt="" style={{ width: "70%", height: "70%", objectFit: "contain" }} />
          </Box>
          <Typography
            sx={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "25px",
              // fontStyle: "italic",
              color: "#0a475e",
              letterSpacing: "0.3px",
            }}
          >
            My Picture Gallery
          </Typography>
        </Box>

        {/* Heading */}
        <Box className="auth-fade-up-d1" sx={{ mb: 4 }}>
          <Typography
            sx={{
              fontFamily: "'Playfair Display', serif",
              fontSize: { xs: "30px", sm: "38px" },
              fontWeight: 700,
              color: "#070706",
              lineHeight: 1.15,
              mb: 0.75,
            }}
          >
            {isRegister ? "Create Account" : "Welcome Back"}
          </Typography>
          <Typography
            sx={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "14px",
              color: '#0a475e',
              letterSpacing: "0.3px",
            }}
          >
            {isRegister
              ? "Join a community of visual storytellers"
              : "Sign in to explore your gallery. Your moments are waiting"}
          </Typography>
        </Box>

        {/* Error */}
        {error && (
          <Box
            sx={{
              mb: 2,
              px: 2,
              py: 1.25,
              borderRadius: "8px",
              background: "rgba(220, 80, 60, 0.12)",
              border: "1px solid rgba(220, 80, 60, 0.3)",
            }}
          >
            <Typography sx={{ color: "#f87272", fontSize: "13px", fontFamily: "'DM Sans', sans-serif" }}>
              {error}
            </Typography>
          </Box>
        )}

        {/* Form */}
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          <Box className="auth-fade-up-d2">
            <TextField
              className="auth-input"
              fullWidth
              size="small" 
              label="Email"
              variant="outlined"
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><AccountCircleIcon /></InputAdornment>
                ),
              }}
              sx={{ mt: 0, mb: 1.5 }}
            />
          </Box>

          <Box className="auth-fade-up-d3">
            <TextField
              className="auth-input"
              fullWidth
              size="small" 
              label="Password"
              type="password"
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><LockIcon /></InputAdornment>
                ),
              }}
              sx={{ mb: 1.5 }}
            />
          </Box>

          {isRegister && (
            <Box className="auth-fade-up-d4">
              <TextField
                className="auth-input"
                fullWidth
                size="small" 
                label="Confirm Password"
                type="password"
                variant="outlined"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start"><LockIcon /></InputAdornment>
                  ),
                }}
                sx={{ mb: 1.5 }}
              />
              <TextField
                className="auth-input"
                fullWidth
                size="small" 
                label="Referral Code (optional)"
                type="text"
                variant="outlined"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start"><AccountCircleIcon /></InputAdornment>
                  ),
                }}
                sx={{ mb: 1.5 }}
              />
            </Box>
          )}

          <Box className="auth-fade-up-d5">
            <Button type="submit" fullWidth className="submit-btn" sx={{ mt: 1 }}>
              {isRegister ? "Create Account" : "Sign In"}
            </Button>
          </Box>
        </form>

        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                my: 3,
            }}
            >
            <Box sx={{ flex: 1, height: "1px", bgcolor: "rgba(0,0,0,0.2)" }} />
            <Box sx={{ px: 2, fontSize: 12, color: "rgba(0,0,0,0.5)", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", }}>
                or
            </Box>
            <Box sx={{ flex: 1, height: "1px", bgcolor: "rgba(0,0,0,0.2)" }} />
        </Box>

        {/* Toggle & forgot */}
        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "rgba(7, 7, 7, 0.4)" }}>
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <Link
              component="button"
              onClick={handleToggle}
              underline="none"
              sx={{
                color: "#0a475e",
                fontWeight: 500,
                fontSize: "13px",
                fontFamily: "'DM Sans', sans-serif",
                transition: "opacity 0.2s",
                "&:hover": { color: "#083d50" },
              }}
            >
              {isRegister ? "Sign In" : "Sign Up"}
            </Link>
          </Typography>

          {!isRegister && (
            <Typography sx={{ mt: 1.5 }}>
              <Link
                component="button"
                onClick={() => navigate("/forgot-password")}
                underline="none"
                sx={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "14px",
                  color: "rgba(7, 7, 7, 0.4)",
                  letterSpacing: "0.3px",
                  transition: "color 0.2s",
                  "&:hover": { color: "#083d50" },
                }}
              >
                Forgot your password?
              </Link>
            </Typography>
          )}
        </Box>

        {/* Decorative corner line */}
        <Box
          sx={{
            position: "absolute",
            bottom: -40,
            right: -24,
            width: 80,
            height: 80,
            borderRight: "1px solid rgba(212,175,110,0.15)",
            borderBottom: "1px solid rgba(212,175,110,0.15)",
            borderRadius: "0 0 8px 0",
            pointerEvents: "none",
          }}
        />
      </Box>
    </Box>
  );
};

export default AuthPage;