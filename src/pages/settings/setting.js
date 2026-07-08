import React, { useState, useEffect, useContext } from "react";
import {
    Typography,
    Box,
    Grid,
    TextField,
    Avatar,
    Button,
    IconButton,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stack,
    Tabs,
    Tab
} from "@mui/material";
import { RefreshIcon, CameraAltIcon } from "../../utils/icons";
import imageCompression from 'browser-image-compression';
import URLS from "../../utils/constant";
import HttpRequests from "../../utils/HttpRequests";
import { useNavigate } from 'react-router-dom';
import { SnackbarContext } from "../../context/SnackbarProvider";
import defaultAvatar from "../../assests/images/default-avatar.png";
import Loader from "../../components/Loader/loader";

const Settings = () => {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [referralCodeCraete, setReferralCode] = useState('');
    const [profilepic, setProfilePic] = useState(null);
    const navigate = useNavigate();
    const { showMessage } = useContext(SnackbarContext);
    const [expiryDate, setExpiryDate] = useState('');
    const [isloading, issetloading] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [changePasswordToggle, setChangePasswordToggle] = useState(false);
    const [activeTab, setActiveTab] = useState(0);
    const [businessId, setBusinessId] = useState("");
    const [businessName, setBusinessName] = useState("");
    const [businessAlias, setBusinessAlias] = useState("");
    const [businessEmail, setBusinessEmail] = useState("");
    const [businessPhone, setBusinessPhone] = useState("");
    const [businessTaxId, setBusinessTaxId] = useState("");

    const getUserId = () => {
        const storedUserData = localStorage.getItem("Userdata");
        if (!storedUserData) return null;
        const user = JSON.parse(storedUserData);
        return user.id || user.user_id || user.user?.id || user.data?.id || null;
    };

    const applyBusinessData = (biz) => {
        if (!biz) return;
        setBusinessId(biz.id ?? "");
        setBusinessName(biz.business_name ?? "");
        setBusinessAlias(biz.business_alias ?? "");
        setBusinessEmail(biz.business_email ?? "");
        setBusinessPhone(biz.business_phone ?? "");
        setBusinessTaxId(biz.business_tax_id ?? "");
    };

    const fetchBusinessInfo = async () => {
        try {
            const request = new HttpRequests();
            const response = await request.get(URLS.businessInformation.get);
            if (response?.status === 200 && response.data) {
                const biz = response.data.business ?? response.data;
                applyBusinessData(biz);
            }
        } catch (error) {
            if (error?.status !== 404) {
                console.error("Failed to fetch business information:", error);
            }
        }
    };

    useEffect(() => {
        const storedUserData = localStorage.getItem("Userdata");
        if (storedUserData) {
            const user = JSON.parse(storedUserData);
            setName(user.name);
            setEmail(user.email);
            const dateObj = new Date(user.referral_expiry_date || user.expiry_date);
            const formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
            setExpiryDate(formattedDate);
            if (user.profilepic) {
                setProfilePic(user.profilepic);
            }
            setReferralCode(user.referral_code);
        }
        fetchBusinessInfo();
    }, []);

    const handleProfilePicUpload = async (e) => {
        issetloading(true);
        const file = e.target.files[0];
        if (!file) return;

        try {
            const originalFilename = file.name;
            const options = {
                maxSizeMB: 2,
                maxWidthOrHeight: 1920,
                useWebWorker: true
            };
            const compressedFile = await imageCompression(file, options);
            const formData = new FormData();
            formData.append("original_name", originalFilename);
            formData.append("profile_pic", compressedFile);

            const request = new HttpRequests();
            const response = await request.post(URLS.uploadfile, formData, {
                "Content-Type": "multipart/form-data",
            });
            if (response && response.imageUrl) {
                const filename = response.imageUrl.split("/").pop();
                const fileUrl = `/file/${filename}`;
                setProfilePic(fileUrl);
                showMessage("Profile picture uploaded successfully.", "success");
            } else {
                alert(`Image upload failed: ${response.message || "Unknown error"}`);
            }
        } catch (err) {
            console.error("Error uploading image:", err.error);
            if (err.status === 413) {
                showMessage(err.error, "error");
            } else {
                showMessage("Error uploading image. Please try again.", "warning");
            }
        } finally {
            issetloading(false);
        }
    }

    const deleteAccount = async () => {
        try {
            const request = new HttpRequests();
            const response = await request.delete(URLS.deleteAccount);
            if (response?.status === 200) {
                showMessage("Your account has been deleted successfully.", "success");
            } else {
                console.error("Account deletion failed on the server");
            }
            setOpenDialog(false);
            request.logout();
            navigate("/");
        } catch (error) {
            console.error("Account Deletion Error:", error);
            showMessage("Something went wrong while deleting your account.", "error");
        }
    }

    const handleNameChange = (e) => {
        setName(e.target.value);
    };
    const handleEmailChange = (e) => {
        setEmail(e.target.value);
    };
    const handleOldPasswordChange = (e) => setOldPassword(e.target.value);
    const handleNewPasswordChange = (e) => setNewPassword(e.target.value);
    const handleConfirmNewPasswordChange = (e) =>
      setConfirmNewPassword(e.target.value);


    const handleSubmit = async () => {
        issetloading(true);
        if (!email || !email.trim()) {
            issetloading(false);
            showMessage("Email Id is required", "error");
            return;
        }
        if (!name || !name.trim()) {
            issetloading(false);
            showMessage("Profile name is required", "error");
            return;
        }
        try {
            const request = new HttpRequests();
            const response = await request.put(URLS.updateProfile, { name, email, profilepic, referral_code: referralCodeCraete });
            if (response.status === 200 && response.data?.user) {
                const updatedUser = {
                    ...response.data.user,
                    name,
                    email,
                    profilepic,
                    referral_code: referralCodeCraete
                };
                setName(name);

                setEmail(email);
                setReferralCode(referralCodeCraete);
                setProfilePic(response.data.user.profilepic);
                localStorage.setItem("Userdata", JSON.stringify(updatedUser));
                showMessage("Profile submitted Successfully!", "success");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            alert("An error occurred while updating the profile.");
        } finally {
            issetloading(false);
        }
    }

    const handlePasswordChange = async () => {
        issetloading(true);
        if (!oldPassword || !oldPassword.trim()) {
          issetloading(false);
          showMessage("Old Password is required", "error");
          return;
        }
        if (!newPassword || !newPassword.trim()) {
          issetloading(false);
          showMessage("New Password is required", "error");
          return;
        }
        if (confirmNewPassword !== newPassword) {
          issetloading(false);
          showMessage(
            "New Password and Confirm New Password do not match",
            "error"
          );
          return;
        }
        if (oldPassword === newPassword) {
          showMessage(
            "New password must be different from old password",
            "error"
          );
          issetloading(false);
          return;
        }
        try {
          const request = new HttpRequests();
          const response = await request.put(URLS.updateProfile, {
            old_password: oldPassword,
            password: newPassword,
          });
          if (response.status === 200 && response.data?.user) {
            setChangePasswordToggle(false);
            setOldPassword("");
            setNewPassword("");
            setConfirmNewPassword("");
            showMessage("Password Change Successfully!", "success");
          }
        } catch (error) {
          if (error.status === 400) {
            showMessage(error.error, "error");
          } else {
            showMessage(
              "Failed to change password. Please check your old password.",
              "error"
            );
          }
          console.error("Error changing password:", error);
        } finally {
          issetloading(false);
        }
    };

    const handleReferralCode = async () => {
        try {
            const request = new HttpRequests();
            const response = await request.get(URLS.referralCode);
            if (response.status === 200) {
                setReferralCode(response.data.referral_code);
                setExpiryDate(new Date(response.data.expiry_date).toLocaleDateString());
                showMessage("Referral code generated!", "success");
            }
        } catch (error) {
            console.error("Failed to fetch referral code", error);
            showMessage("Failed to generate referral code", "error");
        }
    };

    const handleTabChange = (_, newValue) => {
        setActiveTab(newValue);
        if (newValue === 1) {
            setChangePasswordToggle(false);
            setOldPassword("");
            setNewPassword("");
            setConfirmNewPassword("");
        }
    };

    const handleBusinessSubmit = async () => {
        issetloading(true);
        if (!businessName?.trim()) {
            issetloading(false);
            showMessage("Business name is required", "error");
            return;
        }
        const userId = getUserId();
        if (!userId) {
            issetloading(false);
            showMessage("Unable to determine user. Please sign in again.", "error");
            return;
        }
        const payload = {
            user_id: userId,
            business_name: businessName.trim(),
            business_alias: businessAlias.trim(),
            business_email: businessEmail.trim(),
            business_phone: businessPhone.trim(),
            business_tax_id: businessTaxId.trim(),
        };
        try {
            const request = new HttpRequests();
            let response;
            if (businessId) {
                response = await request.put(URLS.businessInformation.update, {
                    id: businessId,
                    ...payload,
                });
            } else {
                response = await request.post(URLS.businessInformation.store, payload);
            }
            if (response?.status === 200) {
                const biz = response.data?.business ?? response.data;
                if (biz) {
                    applyBusinessData(biz);
                }
                showMessage("Business information saved successfully!", "success");
            }
        } catch (error) {
            console.error("Error saving business information:", error);
            showMessage(
                error?.error || "An error occurred while saving business information.",
                "error"
            );
        } finally {
            issetloading(false);
        }
    };
    return (
      <Box
        sx={{
          px: { xs: 1, sm: 3, md: 4 },
          py: { xs: 1, sm: 3 },
          maxWidth: "100%",
          width: { xs: "100%", sm: "90%", md: "900px" },
          margin: "0 auto",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        {isloading && <Loader />}
        <Box component="main" sx={{ flexGrow: 1,px: { xs: 2, sm: 0 }, }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              justifyContent: "left",
              height: { xs: "auto", sm: "50vh" ,md: "50vh"},
              pt: { xs: 2, sm: 0 }
            }}
          >
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              sx={{
                mb: 2,
                borderBottom: 1,
                borderColor: "divider",
                "& .MuiTab-root": { textTransform: "none" },
              }}
            >
              <Tab label="User Profile" />
              <Tab label="Business Information" />
            </Tabs>
            <Grid container spacing={2}>
              {/* Profile Picture Section */}
              {activeTab === 0 && (
              <Grid item xs={12} sm={3}>
                <Stack
                  direction={{ xs: "row", sm: "column" }}
                  alignItems="center"
                  justifyContent="center"
                  spacing={2}
                >
                  <Box sx={{ position: "relative", display: "inline-block" }}>
                    <Avatar
                      alt="Profile Picture"
                      src={
                        profilepic ? URLS.BASE_URL + profilepic : defaultAvatar
                      }
                      sx={{ width: 160, height: 160 }}
                    />
                    <IconButton
                      component="label"
                      sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        color: "#0a475e",
                      }}
                    >
                      <input
                        type="file"
                        hidden
                        onChange={handleProfilePicUpload}
                      />
                      <CameraAltIcon />
                    </IconButton>
                  </Box>

                  {/* Change/Edit Button */}
                  <Button
                    variant="contained"
                    color="primary"
                    sx={{
                      borderRadius: "10px",
                      px: 1,
                      py: 1,
                      backgroundColor: "#0a475e",
                    }}
                    onClick={() => {
                      setChangePasswordToggle(!changePasswordToggle);
                      setOldPassword("");
                      setNewPassword("");
                      setConfirmNewPassword("");
                    }}
                  >
                    {changePasswordToggle ? "Edit Profile" : "Change Password"}
                  </Button>
                </Stack>
              </Grid>
              )}
              {/* Profile / Password / Business Section */}
              {activeTab === 0 && changePasswordToggle ? (
                <Grid item xs={12} sm={9}>
                  <Typography variant="h5" gutterBottom>
                    Change Password
                  </Typography>

                  <TextField
                    label="Old Password"
                    type="password"
                    value={oldPassword}
                    onChange={handleOldPasswordChange}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="New Password"
                    type="password"
                    value={newPassword}
                    onChange={handleNewPasswordChange}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="Confirm New Password"
                    type="password"
                    value={confirmNewPassword}
                    onChange={handleConfirmNewPasswordChange}
                    fullWidth
                    margin="normal"
                  />
                  <Button
                    variant="contained"
                    onClick={handlePasswordChange}
                    sx={{ marginTop: 2, backgroundColor: "#0a475e" }}
                  >
                    Save
                  </Button>
                </Grid>
              ) : activeTab === 0 ? (
                <Grid item xs={12} sm={9}>
                  <Typography variant="h5" gutterBottom>
                    Edit Profile
                  </Typography>
                  <TextField
                    label="Name"
                    value={name}
                    onChange={handleNameChange}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="Email"
                    type="email"
                    value={email}
                    onChange={handleEmailChange}
                    fullWidth
                    margin="normal"
                  />
                  <Box sx={{ mt: 2 }}>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={12} sm={10}>
                        <TextField
                          label="Your reference code"
                          InputProps={{ readOnly: true }}
                          fullWidth
                          value={referralCodeCraete}
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={12} sm={2}>
                        <Tooltip title="Regenerate">
                          <IconButton
                            onClick={handleReferralCode}
                            sx={{
                              border: "1px solid #ccc",
                              borderRadius: 1,
                              width: "100%",
                            }}
                          >
                            <RefreshIcon />
                          </IconButton>
                        </Tooltip>
                      </Grid>
                      {expiryDate &&
                        (() => {
                          // Parse expiryDate as a Date object
                          const expiry = new Date(expiryDate);
                          const today = new Date();

                          // Check if expiry date has passed
                          const isExpired = expiry < today;

                          return (
                            <Grid item xs={12}>
                              <Typography
                                variant="body2"
                                sx={{ color: isExpired ? "red" : "gray" }}
                              >
                                Expires on: {expiryDate}
                              </Typography>
                            </Grid>
                          );
                        })()}
                    </Grid>
                  </Box>

                  <Button
                    variant="contained"
                    onClick={handleSubmit}
                    sx={{ marginTop: 2, backgroundColor: "#0a475e" }}
                  >
                    Save
                  </Button>
                </Grid>
              ) : (
                <Grid item xs={12}>
                  <Typography variant="h5" gutterBottom>
                    Business Information
                  </Typography>
                  <TextField
                    label="Business Name"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    fullWidth
                    margin="normal"
                    required
                  />
                  <TextField
                    label="Business Alias"
                    value={businessAlias}
                    onChange={(e) => setBusinessAlias(e.target.value)}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="Business Email"
                    type="email"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="Business Phone"
                    type="tel"
                    value={businessPhone}
                    onChange={(e) => setBusinessPhone(e.target.value)}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="Business Tax ID"
                    value={businessTaxId}
                    onChange={(e) => setBusinessTaxId(e.target.value)}
                    fullWidth
                    margin="normal"
                  />
                  <Button
                    variant="contained"
                    onClick={handleBusinessSubmit}
                    sx={{ marginTop: 2, backgroundColor: "#0a475e" }}
                  >
                    Save
                  </Button>
                </Grid>
              )}
            </Grid>
          </Box>
        </Box>
        <Button
          variant="contained"
          color="error"
          sx={{
            position: { xs: "fixed", md: "absolute" },
            bottom: {md: 20},
            top: {xs:10 },
            right: {xs:10, md: 125 },
            // zIndex: 1000,
            borderRadius: "50px",
            px: 3,
            py: 1,
            boxShadow: 3,
            alignSelf: "flex-end",
          }}
          onClick={() => setOpenDialog(true)}
        >
          Delete Account
        </Button>
        {/* Confirmation of delete events */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete your account? Deleting it will
              remove all your images, and you will lose access to them
              permanently.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setOpenDialog(false)}
              color="primary"
              variant="outlined"
            >
              Cancel
            </Button>
            <Button
              onClick={deleteAccount}
              sx={{ color: "#fff" }}
              color="error"
              variant="contained"
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
};

export default Settings;
