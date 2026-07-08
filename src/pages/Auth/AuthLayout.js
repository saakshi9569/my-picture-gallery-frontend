import { Outlet } from "react-router-dom";
import { Container, Grid, Box } from "@mui/material";
import '../../assests/css/auth.css'

const AuthLayout = () => {
    return (
        <Container maxWidth="lg" className="auth-root-container">
            <Grid container className="auth-grid-container">
                <Grid item xs={12} md={4} className="auth-form-grid">
                    <Box className="auth-form-box">
                        <Outlet />
                    </Box>
                </Grid>
                <Grid item xs={12} md={8} className="auth-image-grid">
                    <Box className="auth-image-box" />
                </Grid>
            </Grid>
        </Container>
    );
};

export default AuthLayout;

