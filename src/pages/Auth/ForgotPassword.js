import { useState, useContext, useEffect } from "react";
import { Box, Typography, Link, TextField, InputAdornment, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { EmailOutlinedIcon, LockOutlinedIcon, LockOpenIcon } from "../../utils/icons";
import { SnackbarContext } from "../../context/SnackbarProvider";
import HttpRequests from "../../utils/HttpRequests";
import URLS from "../../utils/constant";
import logo from "../../assests/images/myPicturGalleryIcon.png"
import "./Auth.css";

const ForgotPassword = () => {

    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [verificationCode, setVerificationCode] = useState("");
    const [step, setStep] = useState("email"); // "email" → "otp" → "password"
    const [timer, setTimer] = useState(30);
    const [resendEnabled, setResendEnabled] = useState(false);
    const { showMessage } = useContext(SnackbarContext);

    useEffect(() => {
        let interval;
        if (step === "otp" && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setResendEnabled(true);
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const handleResendOTP = async () => {
        await handleSendOTP(); 
        setTimer(30);
        setResendEnabled(false);
    };



    const handleSendOTP = async () => {
        setError('');
        try {
            const request = new HttpRequests();
            const response = await request.post(URLS.sendOTPUrl, { email });
            if (response?.status === 200) {
                showMessage("Mail Sent Successfully. Please check your E-mail!", "success");
                setStep("otp");
                setTimer(30);
                setResendEnabled(false);
            }
        } catch (err) {
            if (err?.errors) {
                setError(err?.errors[0].msg || "Your Verification is failed");
            } else if (err.status === 400) {
                setError(err.error || "Your Verification is failed");
            } else {
                setError("Failed. Please try again");
            }
        }
    }

    const handleVerifyOTP = async () => {
        setError('');
        try {
            const request = new HttpRequests();
            const response = await request.post(URLS.verificationCode, { email, otp: verificationCode });
            if (response?.status === 200) {
                showMessage("Verified Successfully!", "success");
                setStep("password");
            }
        } catch (err) {
            if (err.status === 400) {
                setError(err.error);
            } else {
                setError("Failed. Please try again");
            }
        }
    }

    const handleForgetPassword = async () => {
        setError('');
        if (password !== confirmPassword) {
            setError("The password confirmation does not match!");
            return;
        }
        try {
            const request = new HttpRequests();
            const response = await request.post(URLS.forgotPasword, { email, password });
            if (response?.status === 200) {
                showMessage("You have successfully reset the password. Please log in", "success");
                setStep("email");
                navigate("/");
            }
        } catch (err) {
            if (err.status === 400) {
                setError(err.error);
            } else {
                setError("Failed. Please try again");
            }
        }
    }

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (step === "email") {
            handleSendOTP();
        } else if (step === "otp") {
            handleVerifyOTP();
        } else if (step === "password") {
            handleForgetPassword();
        }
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
          py: 6,
          background: '#ffff',
          // background: "linear-gradient(160deg, #f8f6f0 0%, #0e0c09 50%, #0a0d12 100%)",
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

        <Box sx={{ width: "100%", maxWidth: 380, position: "relative" }}>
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
              <img src= {logo} alt="" style={{width: "70%", height:"70%", objectFit: "contain"}} />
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
              Reset password
            </Typography>
            <Typography
              sx={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "14px",
                color:'#0a475e',
                // color: "rgba(46, 46, 43, 0.4)",
                letterSpacing: "0.3px",
              }}
            >
             "Secure your account and continue your visual journey." — we'll send a verification code to your inbox.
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
          <form onSubmit={handleFormSubmit}>
  
            {/* EMAIL */}
            <Box className="auth-fade-up-d2">
                <TextField
                className="auth-input"
                fullWidth
                size="small" 
                label="Email"
                variant="outlined"
                margin="normal"
                value={email}
                disabled={step === "password"}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                    startAdornment: (
                    <InputAdornment position="start">
                        <EmailOutlinedIcon />
                    </InputAdornment>
                    ),
                }}
                sx={{ mt: 0, mb: 1.5 }}
                />
            </Box>

            {/* OTP */}
            {step === "otp" && (
                <Box className="auth-fade-up-d3">
                <TextField
                    className="auth-input"
                    fullWidth
                    label="Verification Code"
                    variant="outlined"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                        <EmailOutlinedIcon />
                        </InputAdornment>
                    ),
                    }}
                    sx={{ mb: 1.5 }}
                />

                <Typography
                    sx={{
                    fontSize: "13px",
                    color: "rgba(7,7,7,0.5)",
                    textAlign: "right",
                    }}
                >
                    {resendEnabled ? (
                    <Button
                        onClick={handleResendOTP}
                        size="small"
                        type="button"
                        sx={{ textTransform: "none", color: "#0a475e" }}
                    >
                        Resend OTP
                    </Button>
                    ) : (
                    `Resend OTP in ${timer}s`
                    )}
                </Typography>
                </Box>
            )}

            {/* PASSWORD */}
            {step === "password" && (
                <Box className="auth-fade-up-d4">
                <TextField
                    className="auth-input"
                    fullWidth
                    label="New Password"
                    type="password"
                    variant="outlined"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                        <LockOutlinedIcon />
                        </InputAdornment>
                    ),
                    }}
                    sx={{ mb: 1.5 }}
                />

                <TextField
                    className="auth-input"
                    fullWidth
                    label="Confirm Password"
                    type="password"
                    variant="outlined"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                        <LockOpenIcon />
                        </InputAdornment>
                    ),
                    }}
                    sx={{ mb: 1.5 }}
                />
                </Box>
            )}

            {/* BUTTON */}
            <Box className="auth-fade-up-d5">
                <Button
                type="submit"
                fullWidth
                className="submit-btn"
                sx={{ mt: 1 }}
                >
                {step === "email"
                    ? "Send OTP"
                    : step === "otp"
                    ? "Verify OTP"
                    : "Reset Password"}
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

          {/* Toggle & Back to login */}
          <Box sx={{ mt: 3, textAlign: "center" }}>

              <Typography sx={{ mt: 1.5 }}>
                <Link
                  component="button"
                  onClick={() => navigate("/")}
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
                   Back to login
                </Link>
              </Typography>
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

export default ForgotPassword;

