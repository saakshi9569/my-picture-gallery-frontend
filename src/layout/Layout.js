import React, { useEffect, useState } from "react";
import {
    AppBar,
    Divider,
    Toolbar,
    Box,
    Stack,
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
    DialogTitle,
    Dialog,
} from "@mui/material";
import {
    AccountCircleIcon,
    HelpOutlineIcon,
    MenuIcon,
    ChevronLeftIcon,
    DashboardIcon,
    ExpandLessIcon,
    ExpandMoreIcon,
    LogoutIcon,
    EventIcon,
    CreditCardIcon,
    AttachMoneyIcon,
    OpacityIcon,
} from "../utils/icons";
import { alpha } from "@mui/material/styles";
import { Outlet, useNavigate } from "react-router-dom";
import URLS from "../utils/constant";
import HttpRequests from "../utils/HttpRequests";
import { useLocation } from "react-router-dom";
import { useTheme, useMediaQuery } from "@mui/material";
import logo from "../assests/images/myPicturGalleryIcon.png";

const drawerWidth = 292;
const collapsedDrawerWidth = 94;
const primaryColor = "#0a475e";
const accentColor = "#1b85c5";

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
    const [mobileOpen, setMobileOpen] = useState(false);
    const showExpandedContent = !isMobile && open;
    const [accountOpen, setAccountOpen] = useState(true);
    const [settingsOpen, setSettingsOpen] = useState(true);
    const showText = showExpandedContent || isMobile;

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

    const handleNavigate = (path) => {
        navigate(path);
        if (isMobile) {
            setMobileOpen(false);
        }
    };

    const renderNavButton = (item, options = {}) => {
        const { nested = false } = options;
        const active = item.path ? isActive(item.path) : false;

        return (
            <ListItem key={item.label} disablePadding sx={{ mb: 0.75 }}>
                <ListItemButton
                    disabled={item.disabled}
                    onClick={() => {
                        if (item.path) {
                            handleNavigate(item.path);
                        } else if (item.onClick) {
                            item.onClick();
                        }
                    }}
                    sx={{
                        minHeight: nested ? 44 : 52,
                        px: showExpandedContent || isMobile ? 2 : 1.5,
                        py: nested ? 0.75 : 1,
                        mx: showExpandedContent || isMobile ? 0 : 0.5,
                        borderRadius: 3,
                        justifyContent: showExpandedContent || isMobile ? "flex-start" : "center",
                        bgcolor: active ? alpha(accentColor, 0.28) : "transparent",
                        border: `1px solid ${active ? alpha("#ffffff", 0.18) : "transparent"}`,
                        color: item.danger ? "#ffd8d8" : "#ffffff",
                        "&:hover": {
                            bgcolor: item.disabled
                                ? "transparent"
                                : active
                                    ? alpha(accentColor, 0.32)
                                    : alpha("#ffffff", 0.09),
                        },
                        "&.Mui-disabled": {
                            opacity: 0.45,
                            color: alpha("#ffffff", 0.7),
                        },
                    }}
                >
                    <ListItemIcon
                        sx={{
                            minWidth: showExpandedContent || isMobile ? 40 : "auto",
                            color: "inherit",
                            justifyContent: "center",
                        }}
                    >
                        {item.icon}
                    </ListItemIcon>
                    {showText && (
                        <ListItemText
                            primary={item.label}
                            secondary={item.helperText}
                            primaryTypographyProps={{
                                fontSize: nested ? 14 : 15,
                                fontWeight: active ? 700 : 600,
                                lineHeight: 1.2,
                            }}
                            secondaryTypographyProps={{
                                fontSize: 12,
                                color: alpha("#ffffff", 0.65),
                                lineHeight: 1.25,
                            }}
                        />
                    )}
                </ListItemButton>
            </ListItem>
        );
    };

    const sectionTitle = (title) => (
        showText && (
            <Typography
                variant="overline"
                sx={{
                    display: "block",
                    px: 1.5,
                    mb: 1,
                    color: alpha("#ffffff", 0.64),
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.16em",
                }}
            >
                {title}
            </Typography>
        )
    );

    const drawerContent = (
        <Box
            sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                background: `linear-gradient(180deg, ${primaryColor} 0%, #08384a 100%)`,
                color: "#ffffff",
            }}
        >
            <Box sx={{ px: showExpandedContent || isMobile ? 2.5 : 1.5, pt: 2.5, pb: 1.5 }}>
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent={showExpandedContent || isMobile ? "space-between" : "center"}
                    spacing={1}
                >
                    <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        justifyContent={showExpandedContent || isMobile ? "flex-start" : "center"}
                    >
                        <Box
                            sx={{
                                width: 44,
                                height: 44,
                                borderRadius: 3,
                                bgcolor: alpha("#ffffff", 0.12),
                                border: `1px solid ${alpha("#ffffff", 0.16)}`,
                                display: "grid",
                                placeItems: "center",
                                overflow: "hidden", // important for image fit
                            }}
                            >
                            <img
                                src={logo} // change to your logo path
                                alt="logo"
                                style={{
                                width: "70%",
                                height: "70%",
                                objectFit: "contain",
                                }}
                            />
                        </Box>
                        {showText && (
                            <Box>
                                <Typography sx={{ fontWeight: 800, fontSize: 18, lineHeight: 1.1 }}>
                                    MyPictureGallery
                                </Typography>
                                <Typography sx={{ color: alpha("#ffffff", 0.7), fontSize: 12 }}>
                                    Gallery admin panel
                                </Typography>
                            </Box>
                        )}
                    </Stack>
                    { showText &&  (
                        <IconButton onClick={() => setLogoutModal(true)} sx={{ color: "#ffffff" }}>
                            <LogoutIcon />
                        </IconButton>
                    )}
                </Stack>
            </Box>

            <Divider sx={{ borderColor: alpha("#ffffff", 0.08), mx: 2 }} />

            <Box sx={{ flex: 1, overflowY: "auto", px: 1.5, py: 2,
                scrollbarWidth: "none", // Firefox
                msOverflowStyle: "none", // IE/Edge
                "&::-webkit-scrollbar": {
                display: "none", // Chrome, Safari
                },
            }}>
                {sectionTitle("Main")}
                <List disablePadding>
                    {renderNavButton({
                        label: "Dashboard",
                        path: "/dashboard",
                        icon: <DashboardIcon />,
                    })}
                    {renderNavButton({
                        label: "Events",
                        path: "/events",
                        icon: <EventIcon sx={{ fontSize: 22 }} />,
                    })}
                </List>

                <Box sx={{ mt: 1.5 }}>
                    {/* {sectionTitle("Account")} */}
                    {showText && (
                        <ListItem disablePadding>
                            <ListItemButton
                                onClick={() => setAccountOpen(!accountOpen)}
                                sx={{
                                    borderRadius: 3,
                                    px: 2,
                                    py: 1,
                                }}
                            >
                                <ListItemText
                                    primary="Account"
                                    primaryTypographyProps={{
                                        fontSize: 13,
                                        fontWeight: 700,
                                        letterSpacing: "0.1em",
                                        color: alpha("#ffffff", 0.7),
                                    }}
                                />
                                {accountOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            </ListItemButton>
                        </ListItem>
                    )}
                    {(accountOpen || !showText) && (
                        <List disablePadding>
                            {renderNavButton({
                                label: "Profile",
                                helperText: "Personal details and account info",
                                path: "/setting",
                                icon: <AccountCircleIcon />,
                            }, { nested: true })}
                            {renderNavButton({
                                label: "Subscription / Plans",
                                helperText: "Manage billing and active plan",
                                path: "/usersubscription",
                                icon: <AttachMoneyIcon />,
                            }, { nested: true })}
                            {renderNavButton({
                                label: "Credit Cards",
                                helperText: "Saved payment methods",
                                path: "/cards",
                                icon: <CreditCardIcon />,
                            }, { nested: true })}
                        </List>
                    )}
                </Box>

                <Box sx={{ mt: 1.5 }}>
                    {showText && (
                        <ListItem disablePadding>
                            <ListItemButton
                                onClick={() => setSettingsOpen(!settingsOpen)}
                                sx={{
                                    borderRadius: 3,
                                    px: 2,
                                    py: 1,
                                }}
                            >
                                <ListItemText
                                    primary="Settings"
                                    primaryTypographyProps={{
                                        fontSize: 13,
                                        fontWeight: 700,
                                        letterSpacing: "0.1em",
                                        color: alpha("#ffffff", 0.7),
                                    }}
                                />
                                {settingsOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            </ListItemButton>
                        </ListItem>
                    )}
                    {(settingsOpen || !showText) && (
                        <List disablePadding>
                            {renderNavButton({
                                label: "Watermark Settings",
                                helperText: "Adjust watermark behavior",
                                path: "/watermarksettings",
                                icon: <OpacityIcon />,
                                disabled: !watermarkEnabled,
                            }, { nested: true })}
                        </List>
                    )}
                </Box>

                <Box sx={{ mt: 1.5 }}>
                    {sectionTitle("Support")}
                    <List disablePadding>
                        {renderNavButton({
                            label: "FAQ",
                            path: "/faq",
                            icon: <HelpOutlineIcon />,
                        })}
                    </List>
                </Box>
            </Box>

            {!isMobile && showExpandedContent && (
                <Box sx={{ p: 1.5, display: "flex", justifyContent: "right" }}>
                    <IconButton onClick={() => setOpen(false)} sx={{ color: "#ffffff" }}>
                        <ChevronLeftIcon />
                    </IconButton>
                </Box>
            )}

            {!isMobile && !showExpandedContent && (
                <Box sx={{ p: 1.5, display: "flex", justifyContent: "center" }}>
                    <IconButton onClick={() => setOpen(true)} sx={{ color: "#ffffff" }}>
                        <MenuIcon />
                    </IconButton>
                </Box>
            )}
        </Box>
    );

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#edf4f7" }}>
            <CssBaseline />

            {isMobile && (
                <AppBar
                    position="fixed"
                    elevation={0}
                    sx={{
                        bgcolor: alpha(primaryColor, 0.96),
                        backdropFilter: "blur(12px)",
                        borderBottom: `1px solid ${alpha("#ffffff", 0.12)}`,
                    }}
                >
                    <Toolbar sx={{ minHeight: "72px !important" }}>
                        <IconButton
                            edge="start"
                            color="inherit"
                            onClick={() => setMobileOpen(true)}
                            sx={{ mr: 1.5 }}
                        >
                            <MenuIcon />
                        </IconButton>
                        <Box>
                            <Typography sx={{ fontWeight: 800, fontSize: 18 }}>
                                MyPictureGallery
                            </Typography>
                            <Typography sx={{ fontSize: 12, color: alpha("#ffffff", 0.7) }}>
                                Gallery admin panel
                            </Typography>
                        </Box>
                    </Toolbar>
                </AppBar>
            )}

            <Box
                component="nav"
                sx={{
                    width: { md: open ? drawerWidth : collapsedDrawerWidth },
                    flexShrink: { md: 0 },
                }}
            >
                {isMobile ? (
                    <Drawer
                        variant="temporary"
                        open={mobileOpen}
                        onClose={() => setMobileOpen(false)}
                        ModalProps={{ keepMounted: true }}
                        sx={{
                            display: { xs: "block", md: "none" },
                            "& .MuiDrawer-paper": {
                                width: drawerWidth,
                                boxSizing: "border-box",
                                border: "none",
                            },
                        }}
                    >
                        {drawerContent}
                    </Drawer>
                ) : (
                    <Drawer
                        variant="permanent"
                        open={open}
                        sx={{
                            display: { xs: "none", md: "block" },
                            width: open ? drawerWidth : collapsedDrawerWidth,
                            flexShrink: 0,
                            "& .MuiDrawer-paper": {
                                width: open ? drawerWidth : collapsedDrawerWidth,
                                boxSizing: "border-box",
                                border: "none",
                                transition: theme.transitions.create("width", {
                                    easing: theme.transitions.easing.sharp,
                                    duration: theme.transitions.duration.enteringScreen,
                                }),
                                overflowX: "hidden",
                            },
                        }}
                    >
                        {drawerContent}
                    </Drawer>
                )}
            </Box>

            {/* Main Content */}
            <Box component="main" 
                sx={{ 
                    flexGrow: 1, 
                    minHeight: "100vh", 
                    px: { xs: 2, sm: 3, md: 4 },
                    py: { xs: 2, md: 3 },
                    pt: { xs: 11, md: 3 },
                    background: "linear-gradient(180deg, #f7fbfc 0%, #edf4f7 100%)",
                }}>

                <Box
                    sx={{
                        minHeight: "calc(100vh - 48px)",
                        borderRadius: { xs: 3, md: 5 },
                        p: { xs: 1.5, sm: 2, md: 3 },
                        backgroundColor: alpha("#ffffff", 0.74),
                        backdropFilter: "blur(8px)",
                        boxShadow: "0 24px 60px rgba(10, 71, 94, 0.08)",
                    }}
                >
                    <Outlet />
                </Box>

                <Dialog
                    open={logoutModal}
                    onClose={() => setLogoutModal(false)}
                    maxWidth="xs"
                    fullWidth
                    PaperProps={{
                        sx: {
                            overflow: "hidden",
                            borderRadius: 5,
                            border: `1px solid ${alpha(primaryColor, 0.08)}`,
                            background: "linear-gradient(180deg, #ffffff 0%, #f4f8fb 100%)",
                            boxShadow: "0 30px 80px rgba(10, 71, 94, 0.22)",
                        },
                    }}
                    BackdropProps={{
                        sx: {
                            backgroundColor: alpha("#052734", 0.58),
                            backdropFilter: "blur(6px)",
                        },
                    }}
                >
                    <Box
                        sx={{
                            position: "relative",
                            px: 3,
                            pt: 3,
                            pb: 1.5,
                            background: "radial-gradient(circle at top right, rgba(27, 133, 197, 0.22), transparent 42%), linear-gradient(135deg, #08384a 0%, #0a475e 55%, #12739f 100%)",
                            color: "#ffffff",
                        }}
                    >
                         <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                mb: 1,
                            }}
                        >
                        <Box
                            sx={{
                                width: 68,
                                height: 68,
                                borderRadius: "22px",
                                display: "grid",
                                placeItems: "center",
                                mb: 2,
                                backgroundColor: alpha("#ffffff", 0.14),
                                border: `1px solid ${alpha("#ffffff", 0.16)}`,
                                boxShadow: "0 16px 34px rgba(0, 0, 0, 0.18)",
                            }}
                        >
                            <LogoutIcon sx={{ fontSize: 32, color: "#ffffff" }} />
                        </Box>
                        <DialogTitle sx={{ p: 0, fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>
                            Ready to log out?
                        </DialogTitle>
                        </Box>
                        <Typography sx={{ mt: 1, maxWidth: 320, color: alpha("#ffffff", 0.78), fontSize: 14.5, lineHeight: 1.65 }}>
                            You&apos;ll end your current session and return to the login screen. Your saved data will stay secure.
                        </Typography>
                    </Box>

                    <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1.25, flexDirection: { xs: "column-reverse", sm: "row" } }}>
                        <Button
                            onClick={() => setLogoutModal(false)}
                            variant="outlined"
                            fullWidth
                            sx={{
                                py: 1.35,
                                borderRadius: 999,
                                borderColor: alpha(primaryColor, 0.22),
                                color: primaryColor,
                                fontWeight: 700,
                                "&:hover": {
                                    borderColor: alpha(primaryColor, 0.36),
                                    backgroundColor: alpha(primaryColor, 0.04),
                                },
                            }}
                        >
                            Stay Logged In
                        </Button>
                        <Button
                            onClick={handleLogout}
                            variant="contained"
                            fullWidth
                            sx={{
                                py: 1.35,
                                borderRadius: 999,
                                color: "#fff",
                                fontWeight: 800,
                                background: "linear-gradient(135deg, #ff6b57 0%, #e53935 100%)",
                                boxShadow: "0 16px 30px rgba(229, 57, 53, 0.28)",
                                "&:hover": {
                                    background: "linear-gradient(135deg, #ff5a46 0%, #d32f2f 100%)",
                                    boxShadow: "0 18px 34px rgba(229, 57, 53, 0.34)",
                                },
                            }}
                        >
                            Logout Now
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Box >
    )
}

export default Layout;
