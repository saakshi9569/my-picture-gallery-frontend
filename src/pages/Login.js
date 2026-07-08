import { useState } from "react";
import { Container, Grid, Box, Typography, TextField, Button, Link, InputAdornment } from "@mui/material";
import { AccountCircleIcon,LockIcon } from "../utils/icons";
import loginImage from "../assests/images/bg.svg";
import { useNavigate } from "react-router-dom";
import URLS from "../utils/constant"
import HttpRequests from "../utils/HttpRequests";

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
        if(response.data.subscribed){
          navigate("/events");
        }else{
          navigate("/usersubscription");
        }
      } else {
        setError("Invalid login response.Please try again.");
      }
    } catch (err) {
      if (err?.errors) {
        setError(err?.errors[0].msg);
      } else if (err.status === 400) {
        setError(err.error);
      } else if (err.status === 500) {
        setError(err.message || "Internal server error. Please try again later.");
      } else {
        setError(err.message || "Login failed. Please try again.");
      }
    }
  };


  // Register API Call
  const handleRegister = async () => {
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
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
      if (err?.errors) {
        setError(err?.errors[0].msg);
      }else if (err.status === 400) {
        setError(err.error);
      } else {
        setError("Registration failed. Please try again");
      }
    }
  };

  // Handle Form Submission
  const handleSubmit = () => {
    if (isRegister) {
      handleRegister();
    } else {
      handleLogin();
    }
  };

  // Toggle Between Login & Register
  const handleToggle = () => {
    setIsRegister((prev) => !prev);
    setEmail(""); // Clear inputs when toggling
    setPassword("");
    setConfirmPassword("");
    setError("");
    setReferralCode("");
  };

  return (
    <Container maxWidth="lg">
      <Grid container sx={{ height: "110vh" }}>
        {/* Left Side: Login/Register Form */}
        <Grid item xs={12} md={4} sx={{ display: "flex", alignItems: "center" }}>
          <Box sx={{ width: "80%", p: 4, bgcolor: "white", borderRadius: 2, boxShadow: 3 }}>
            <Box sx={{ textAlign: "center", mb: 2 }}>
              <Typography variant="h4" fontWeight="bold">
                {isRegister ? "Register" : "Login"}
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                {isRegister ? "Create a new account" : "Sign in to your account"}
              </Typography>
            </Box>

            {/* Show error message */}
            {error && <Typography color="error">{error}</Typography>}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
            >
              {/* Email Input */}
              <TextField
                fullWidth
                label="Email"
                variant="outlined"
                margin="normal"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AccountCircleIcon />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Password Input */}
              <TextField
                fullWidth
                label="Password"
                type="password"
                variant="outlined"
                margin="normal"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Register: Confirm Password Field */}
              {/* Register: Confirm Password and Referral Code Fields */}
              {isRegister && (
                <>
                  <TextField
                    fullWidth
                    label="Confirm Password"
                    type="password"
                    variant="outlined"
                    margin="normal"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Referral Code"
                    type="text"
                    variant="outlined"
                    margin="normal"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <AccountCircleIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </>
              )}

              {/* {isRegister && (
              <TextField
                fullWidth
                label="Confirm Password"
                type="password"
                variant="outlined"
                margin="normal"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon />
                    </InputAdornment>
                  ),
                }}
              />
            )} */}

              {/* Submit Button */}
              <Button
                type="submit" 
                fullWidth
                variant="contained"
                sx={{ mt: 2, bgcolor: "#0a475e", color: "white", "&:hover": { bgcolor: "#05455cff" } }}
                // onClick={handleSubmit}
              >
                {isRegister ? "Register" : "Login"}
              </Button>
              </form>

              {/* Toggle Between Login & Register */}
              <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mt: 2 }}>
                <Typography variant="body2">
                  {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
                  <Link component="button" onClick={handleToggle} underline="hover" color="primary">
                    {isRegister ? "Login here" : "Sign up"}
                  </Link>
                </Typography>
              </Box>
              {!isRegister && (
              <Typography variant="body2" sx={{ mt: 1, textAlign: "center" }}>
                <Link
                  component="button"
                  onClick={() =>  navigate("/forgot-password")}
                  underline="hover"
                  color="primary"
                >
                  Forgot Password?
                </Link>
              </Typography>
            )}
          </Box>
        </Grid>

        {/* Right Side: Background Image */}
        <Grid item xs={12} md={8}>
          <Box
            sx={{
              height: "100%",
              backgroundImage: `url(${loginImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              borderRadius: "8px",
            }}
          />
        </Grid>
      </Grid>
    </Container>
  );
};

export default AuthPage;

