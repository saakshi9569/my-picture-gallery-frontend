import React, { useEffect, useState } from "react";
import {
    Toolbar,
    Box,
    CssBaseline,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    IconButton,
    Typography,
    DialogActions,
    Button,
    DialogContent,
    DialogTitle,
    Dialog,
} from "@mui/material";
import {
    HelpOutlineIcon,
    MenuIcon,
    ChevronLeftIcon,
    DashboardIcon,
    SettingsIcon,
    LogoutIcon,
    EventIcon,
    SubscriptionsIcon,
    CreditCardIcon,
    OpacityIcon,
} from "../utils/icons";
import { Outlet, useNavigate } from "react-router-dom";
import URLS from "../utils/constant";
import HttpRequests from "../utils/HttpRequests";
import { useLocation } from "react-router-dom";
import { useTheme, useMediaQuery } from "@mui/material";

const drawerWidth = 240;
const primaryColor = '#0a475e';

const Layout = ({ children }) => {
    const [open, setOpen] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const currentPath = location.pathname;
    const [logoutModal, setLogoutModal] = useState(false);
    const isActive = (path) => currentPath.startsWith(path);
    const [watermarkEnabled, setWatermarkEnabled] = useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    useEffect(() => {
        handleWatermarkSettings();
    }, []);

    useEffect(() => {
       if (isMobile) {
         setOpen(false);
       }
    },[isMobile,location.pathname]);

    const handleLogout = async () => {
        try {
            const request = new HttpRequests();
            const response = await request.post(URLS.logout);
            if (response?.status === 200) {
                console.log("Logout successful on the server");
            } else {
                console.error("Logout failed on the server");
            }
            setLogoutModal(false);
            localStorage.clear();
            request.logout();
            window.location.href = "/";
        } catch (error) {
            console.error("Logout Error:", error);
        }
    };

    const handleWatermarkSettings = async () => {
        try{
            const request = new HttpRequests();
            const response = await request.get(URLS.watermarkEnabled);
            if(response?.success === true){
                const watermarkStatus = response.data.watermark_enabled;
                setWatermarkEnabled(watermarkStatus);
            }
        }catch(err){
            console.error("Error fetching watermark settings:", err);
        }
    }

    return (
        <Box sx={{ display: "flex" }}>
            <CssBaseline />

            {/* Sidebar Navigation */}
            <Drawer
                variant="permanent"
                open={open}
                sx={(theme) => {
                    const baseWidth = open ? drawerWidth : 60;
                    const smallScreenWidth = open ? 200 : 40;

                    return {
                        width: {
                            xs: smallScreenWidth,
                            sm: baseWidth
                        },
                        flexShrink: 0,
                        transition: "width 0.3s",
                        [`& .MuiDrawer-paper`]: {
                            width: {
                                xs: smallScreenWidth,
                                sm: baseWidth
                            },
                            backgroundColor: primaryColor,
                            color: "white",
                            overflowX: "hidden",
                            transition: "width 0.3s",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                        },
                        [theme.breakpoints.down('sm')]: {
                            position: "fixed",
                            zIndex: 100,
                        },
                    };
                }}
            >
                {/* Sidebar Content */}
                <Box>
                    <Toolbar />
                    {/* <Box
                        sx={{
                            display: 'flex',
                            justifyContent: open ? 'flex-start' : 'center',
                            alignItems: 'center',
                            px: 2,
                            py: 1,
                            mb: 1,
                        }}
                    >
                        <img
                            src={logo} // Replace with your actual path
                            alt="Logo"
                            style={{
                                height: 40,
                                width: open ? 'auto' : 30,
                                transition: 'width 0.3s'
                            }}
                        />
                    </Box> */}
                    <List>
                        <ListItemButton
                            sx={{
                                justifyContent: open ? "flex-start" : "center",
                                px: 2.5,
                                backgroundColor: isActive("/dashboard") ? "#1b85c573" : "primaryColor",
                            }}
                            onClick={() => navigate("/dashboard")} // Navigate to the 'FilterImage' page
                        >
                            <ListItemIcon sx={{
                                color: "white", minWidth: open ? "auto" : 0,
                            }}>
                                <DashboardIcon />
                            </ListItemIcon>
                            {open && <ListItemText primary="Dashboard" />}
                        </ListItemButton>
                        {[
                            // { text: "Reports", icon: <BarChartIcon /> },

                        ].map((item, index) => (
                            <ListItem key={index} disablePadding sx={{ justifyContent: open ? "flex-start" : "center" }}>
                                <ListItemButton sx={{ justifyContent: open ? "flex-start" : "center", px: 2.5 }}>
                                    <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>{item.icon}</ListItemIcon>
                                    {open && <ListItemText primary={item.text} />}
                                </ListItemButton>
                            </ListItem>
                        ))}

                        <ListItemButton
                            sx={{
                                justifyContent: open ? "flex-start" : "center", px: 2.5,
                                backgroundColor: isActive("/setting") ? "#1b85c573" : "primaryColor",
                            }}
                            onClick={() => navigate("/setting")} // Navigate to the 'FilterImage' page
                        >
                            <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>
                                <SettingsIcon />
                            </ListItemIcon>
                            {open && <ListItemText primary="Settings" />}
                        </ListItemButton>

                        {/* <ListItemButton
                            sx={{ justifyContent: open ? "flex-start" : "center", px: 2.5 }}
                            onClick={() => navigate("/filterimage")} // Navigate to the 'FilterImage' page
                        >
                            <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>
                                <SearchIcon />
                            </ListItemIcon>
                            {open && <ListItemText primary="Find me" />}
                        </ListItemButton> */}

                        <ListItemButton
                            sx={{
                                justifyContent: open ? "flex-start" : "center", px: 2.5,
                                backgroundColor: isActive("/events") ? "#1b85c573" : "primaryColor",
                            }}
                            onClick={() => navigate("/events")} // Navigate to the 'Events' page
                        >
                            <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>
                                <EventIcon /> {/* Event icon */}
                            </ListItemIcon>
                            {open && <ListItemText primary="Events" />}
                        </ListItemButton>

                        <ListItem disablePadding sx={{ justifyContent: open ? "flex-start" : "center" }}>
                            <ListItemButton
                                sx={{
                                    justifyContent: open ? "flex-start" : "center", px: 2.5,
                                    backgroundColor: isActive("/usersubscription") ? "#1b85c573" : "primaryColor",
                                }}
                                onClick={() => navigate('/usersubscription')}
                            >
                                <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>
                                    <SubscriptionsIcon />
                                </ListItemIcon>
                                {open && <ListItemText primary="Subscription" />}
                            </ListItemButton>
                        </ListItem>

                        <ListItem disablePadding sx={{ justifyContent: open ? "flex-start" : "center" }}>
                            <ListItemButton
                                sx={{
                                    justifyContent: open ? "flex-start" : "center", px: 2.5,
                                    backgroundColor: isActive("/cards") ? "#1b85c573" : "primaryColor",
                                }}
                                onClick={() => navigate('/cards')}
                            >
                                <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>
                                    <CreditCardIcon />
                                </ListItemIcon>
                                {open && <ListItemText primary="Cards" />}
                            </ListItemButton>
                        </ListItem>

                        <ListItem disablePadding sx={{ justifyContent: open ? "flex-start" : "center" }}>
                            <ListItemButton
                                sx={{
                                    justifyContent: open ? "flex-start" : "center", px: 2.5,
                                    backgroundColor: isActive("/faq") ? "#1b85c573" : "primaryColor",
                                }}
                                onClick={() => navigate('/faq')}
                            >
                                <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>
                                    <HelpOutlineIcon /> {/* You can use any icon, this one is for FAQ */}
                                </ListItemIcon>
                                {open && <ListItemText primary="FAQ" />}
                            </ListItemButton>
                        </ListItem>

                        {watermarkEnabled && (
                            <ListItem disablePadding sx={{ justifyContent: open ? "flex-start" : "center" }}>
                                <ListItemButton
                                    sx={{
                                        justifyContent: open ? "flex-start" : "center", px: 2.5,
                                        backgroundColor: isActive("/watermarksettings") ? "#1b85c573" : "primaryColor",
                                    }}
                                    onClick={() => navigate('/watermarksettings')}
                                >
                                    <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>
                                        <OpacityIcon /> 
                                    </ListItemIcon>
                                    {open && <ListItemText primary="Watermark Settings" />}
                                </ListItemButton>
                            </ListItem>
                        )}


                        {/* Logout Button */}
                        <ListItem disablePadding sx={{ justifyContent: open ? "flex-start" : "center" }}>
                            <ListItemButton
                                sx={{ justifyContent: open ? "flex-start" : "center", px: 2.5 }}
                                onClick={() => setLogoutModal(true)} // Navigate to Login page
                            >
                                <ListItemIcon sx={{ color: "white", minWidth: open ? "auto" : 0 }}>
                                    <LogoutIcon />
                                </ListItemIcon>
                                {open && <ListItemText primary="Logout" />}
                            </ListItemButton>
                        </ListItem>
                    </List>
                </Box>

                {/* Toggle Button at the Bottom */}
                <Box sx={{ display: "flex", justifyContent: open ? "flex-end" : "center", p: 1 }}>
                    <IconButton onClick={() => setOpen(!open)} sx={{ color: "white" }}>
                        {open ? <ChevronLeftIcon /> : <MenuIcon />}
                    </IconButton>
                </Box>
            </Drawer>



            {/* Main Content */}
            <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
                {/* <AppBar position="static" sx={{ backgroundColor: primaryColor }}>
                    <Toolbar>
                        <Typography variant="h6" noWrap>
                            Analytics Dashboard
                        </Typography>
                    </Toolbar>
                </AppBar> */}

                {/* Confirmation of delete events */}
                <Dialog open={logoutModal} onClose={() => setLogoutModal(false)}>
                    <DialogTitle>Confirm </DialogTitle>
                    <DialogContent>
                        <Typography>Are you sure you want to logout?
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setLogoutModal(false)} color="primary" variant="outlined" >
                            Cancel
                        </Button>
                        <Button onClick={handleLogout} sx={{ color: '#fff' }} color="error" variant="contained">
                            Logout
                        </Button>
                    </DialogActions>
                </Dialog>

                <Outlet />
            </Box>
        </Box >
    )
}

export default Layout;