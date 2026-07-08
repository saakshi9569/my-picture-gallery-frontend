import { useState, useContext, useEffect } from "react";
import { Box, Typography, Link, TextField, InputAdornment, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { EmailOutlinedIcon, LockOutlinedIcon, LockOpenIcon } from "../../utils/icons";
import { SnackbarContext } from "../../context/SnackbarProvider";
import HttpRequests from "../../utils/HttpRequests";
import URLS from "../../utils/constant";
import '../../assests/css/auth.css'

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
        <Box>
            <Box className="header-container">
                <Typography variant="h4" fontWeight="bold" className="title">
                    Reset password
                </Typography>
                {error && <Typography color="error">{error}</Typography>}

                <form onSubmit={handleFormSubmit}>
                    {/* Email Input */}
                    <TextField
                        fullWidth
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
                    />

                    {/* OTP Input */}
                    {step === "otp" && (
                        <>
                            <TextField
                                fullWidth
                                label="Verification Code"
                                variant="outlined"
                                margin="normal"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <EmailOutlinedIcon />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <Box className="resend-container">
                                <Typography variant="body2" color="textSecondary">
                                    {resendEnabled ? (
                                        <Button
                                            onClick={handleResendOTP}
                                            variant="text"
                                            size="small"
                                            className="resend-otp-button"
                                            type="button" 
                                        >
                                            Resend OTP
                                        </Button>
                                    ) : (
                                        `Resend OTP in ${timer}s`
                                    )}
                                </Typography>
                            </Box>
                        </>
                    )}

                    {/* Password Inputs */}
                    {step === "password" && (
                        <>
                            <TextField
                                fullWidth
                                label="New Password"
                                type="password"
                                variant="outlined"
                                margin="normal"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <LockOutlinedIcon />
                                        </InputAdornment>
                                    ),
                                }}
                            />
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
                                            <LockOpenIcon />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </>
                    )}

                    {/* Submit Button */}
                    <Button type="submit" fullWidth variant="contained" className="submit-button">
                        {step === "password" ? "Reset Password" : step === "otp" ? "Verify OTP" : "Send OTP"}
                    </Button>
                </form>
            </Box>

            <Box className="back-link-container">
                <Typography variant="body2">
                    <Link component="button" onClick={() => navigate("/")} underline="hover" color="primary">
                        Back to login
                    </Link>
                </Typography>
            </Box>
        </Box>
    );
};

export default ForgotPassword;

