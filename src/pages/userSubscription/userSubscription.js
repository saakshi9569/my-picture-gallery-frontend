import React, { useContext } from "react";
import {
    Container, Grid, Card, Box, CardContent, Typography, Button,
    Dialog, DialogTitle, DialogContent, DialogActions, ListItemText,
    ListItemIcon, ListItem, List , TableCell , TableContainer , Table , TableHead , TableRow , TableBody , Paper,
    TablePagination, Drawer, TextField, Divider, FormControlLabel, RadioGroup, Radio,
} from '@mui/material';
import { ArrowBackIcon } from "../../utils/icons"
import HttpRequests from '../../utils/HttpRequests';
import URLS from '../../utils/constant';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SnackbarContext } from "../../context/SnackbarProvider";
import helcimPayment from "./helcimPayment";
import Loader from "../../components/Loader/loader";

const UserSubscription = () => {
    const navigate = useNavigate();
    const [data, setData] = useState([])
    const [subsId, setSubsId] = useState(null)
    const [openDialog, setOpenDialog] = useState(false);
    const [cancelModal, setCancelModal] = useState(false);
    const [currentPlan, setCurrentPlan] = useState(null);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [currentSubscriptionId, setCurrentSubscriptionId] = useState(null);
    const { showMessage } = useContext(SnackbarContext);
    const [isloading, issetloading] = useState(false);
    const [planShow, setPlanShow] = useState(false);
    const [status, setStatus] = useState(null);
    const [statusModal, setStatusModal] = useState(false);
    const [statusAction, setStatusAction] = useState(null);
    const [subscriptionHistory , setSubscriptionHistory] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10); 
    const [couponModal, setCouponModal] = useState(false);
    const [couponCode, setCouponCode] = useState("");
    const [couponError, setCouponError] = useState("");
    const [finalPrice, setFinalPrice] = useState(null);
    const [promoData, setPromoData] = useState(null);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [feedbackModal, setFeedbackModal] = useState(false);
    const [feedbackType, setFeedbackType] = useState('');
    const [feedbackDescription, setFeedbackDescription] = useState(''); 

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0); 
    };

    const paginatedData = subscriptionHistory.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    const formatDate = (date) =>
      new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    
    const formatLocalDate = (dateStr) => {
      if (!dateStr) return "-";

      const date = new Date(dateStr);
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");

      return `${yyyy}-${mm}-${dd}`;
    };


    useEffect(() => {
        const fetchData = async () => {
            await checkSubscription();
            await subscriptionApi();
            await handleUserSubscriptionHistory();
        };
        fetchData();
    }, []);

    const handleSubscribeClick = (subs) => {
        const breakdown = getPriceBreakdown(subs);
        setSelectedPlan(subs);
        setSubsId(subs.id);
        setFinalPrice(breakdown.finalAmount);
        setCouponCode("");
        setCouponError("");
        setPromoData(null);
        setCouponModal(true);
    };

    const applyCoupon = async () => {
        if (!couponCode) {
            setCouponError("Please enter coupon code");
            return;
        }
        issetloading(true);
        try {
            const request = new HttpRequests();
            const promoBody = {
                subscription_plan_id: subsId,
                couponCode: couponCode,
                amount: getPlanPrice(selectedPlan),
            }
            const res = await request.post(URLS.promoCodeValidation, promoBody);
            if (res.status === 200) {
                setCouponError("");
                const promotionalData = res.data;
                setPromoData(promotionalData);
                const newBreakdown = getPriceBreakdown(selectedPlan, promotionalData);
                setFinalPrice(newBreakdown.finalAmount);
                showMessage("Coupon applied successfully!", "success");
            }
        } catch (err) {
            setPromoData(null);
            setFinalPrice(getPriceBreakdown(selectedPlan, null).finalAmount);
            setCouponError(err?.error || "Invalid coupon");
        } finally {
            issetloading(false);
        }
    };

    const checkSubscription = async () => {
        try {
            const request = new HttpRequests();
            const respo = await request.get(URLS.checkSubscription);
            console.log("Check Subscription Response:", respo);
            if (respo.success ) {
                //  NO ACTIVE SUBSCRIPTION
                if (respo?.isSubscribed === false) {
                  console.log("No active subscription found.");
                  setPlanShow(true);
                  return;
                }
                // ACTIVE SUBSCRIPTION OR PAUSED SUBSCRIPTION
                if(respo.data.userSubscription.subscription_plan_id){
                    setStartDate(respo.data.userSubscription.started_at);
                    setEndDate(respo.data.userSubscription.end_date);
                    setCurrentPlan(respo.data.subscriptionDetails);
                    setCurrentSubscriptionId(respo.data.userSubscription.subscription_plan_id)
                    setStatus(respo.data.userSubscription.status);
                    console.log("Active subscription found:", respo.data.userSubscription);
                    if (respo.data.userSubscription.status === 'paused') {
                        setPlanShow(true);
                    }
                }
            }
        } catch (error) {
            console.error("Error:", error);
        }
    };

    const subscriptionApi = async () => {
        issetloading(true);
        try {
            const request = new HttpRequests();
            const respo = await request.get(URLS.subscription);
            if (respo.success) {
                setData(respo.data)
            }
        } catch (error) {
            console.error("Error:", error);
        }finally{
            issetloading(false);
        }
    }
    const showOriginalOnly = data.userPaidDiscount === true;

    const userSubscribe = async () => {
        issetloading(true);
        const body = {
            subscription_plan_id: subsId,
            price: Number(finalPrice || getPriceBreakdown(selectedPlan).finalAmount),
        }
        if (promoData?.offer_id) {
            body.promotionId = promoData.offer_id;
        }
        try {
            const request = new HttpRequests();
            const respo = await request.post(URLS.usersubscribe, body)
            if (respo.status === 200) {
                const { message ,data} = respo;
                const { helcim_checkoutToken: checkoutToken, helcim_secretToken: secretToken, } = data || {};
                if (secretToken && checkoutToken) {
                    setCouponModal(false);
                    helcimPayment(checkoutToken, showMessage, secretToken, subsId, navigate,issetloading, {
                        price: body.price,
                        promotionId: body.promotionId,
                    });
                } else {
                    navigate('/events');
                }
                setPlanShow(true);
                showMessage(message || "Subscription created!", "success");
            }
        } catch (error) {
            const helcimError = error?.error?.data?.errors || "Subscription failed. Please try again.";
            // console.error("Error in userSubscription:", error);
            let messageToShow = helcimError;
            if (helcimError === "Contact name or business name should be filled") {
                messageToShow = "Please complete your profile (name) before subscribing in setting page";
            }

            if (error?.error?.status === 400) {
                showMessage(messageToShow, "error");
            } else {
                showMessage("Subscription failed. Please try again.", "error");
            }
        } finally {
            issetloading(false);
        }
    }

    const handleCancelSubscription = async () => {
        issetloading(true);
        try {
            const request = new HttpRequests();
            const response = await request.delete(URLS.CancelSubscriptionUrl);

            if (response.status === 200) {
                setPlanShow(true);
                setCurrentPlan(null);
                setCurrentSubscriptionId(null);
                checkSubscription();
                showMessage(response.message || "Subscription cancelled successfully!", "success");
                // Open feedback modal after successful cancellation
                setCancelModal(false);
                setFeedbackModal(true);
            } 
        } catch (error) {
            // console.error("Cancel Subscription Error:", error);
            if(error.status === 400){
                showMessage(error.error || "Failed to cancel subscription.", "error");
            }else{
                showMessage("An unexpected error occurred while cancelling subscription.", "error");
            }
        }finally{
            issetloading(false);
        }
    };

    const handleSubmitFeedback = async () => {
        // Validate both fields are required
        if (!feedbackType) {
            showMessage("Please select a feedback type.", "error");
            return;
        }

        issetloading(true);
        try {
            const feedbackBody = {
                type: feedbackType,
                description: feedbackDescription.trim() || null,
            };

            const request = new HttpRequests();
            const response = await request.post(URLS.submitFeedback, feedbackBody);

            if (response.status === 200 || response.success) {
                showMessage("Thank you for your feedback!", "success");
            }
        } catch (error) {
            console.error("Feedback submission error:", error);
            showMessage("Failed to submit feedback.", "warning");
        } finally {
            setFeedbackModal(false);
            setFeedbackType('');
            setFeedbackDescription('');
            issetloading(false);
        }
    };

    const handleUpdateSubscriptionStatus = async () => {
        if (!statusAction) return;
        issetloading(true);
        try {
            const request = new HttpRequests();
            const body = {
                status: statusAction,
                subscription_plan_id: currentSubscriptionId,
            };
            const response = await request.put(URLS.updateSubscriptionStatus, body);

            if (response.status === 200 || response.success) {
                const nextStatus = statusAction === 'pause' ? 'paused' : 'active';
                setStatus(nextStatus);
                if (statusAction === 'pause') {
                    setPlanShow(true);
                } else {
                    setPlanShow(false);
                }
                showMessage(response.message || `Subscription ${statusAction === 'pause' ? 'paused' : 're-activated'} successfully!`, "success");
                await checkSubscription();
                await handleUserSubscriptionHistory();
                setStatusModal(false);
            }
        } catch (error) {
            if(error.status === 400){
                showMessage(error.error || "Failed to update subscription status.", "error");
            } else {
                showMessage("An unexpected error occurred while updating subscription status.", "error");
            }
        } finally {
            issetloading(false);
        }
    };

    const handleUserSubscriptionHistory = async () => {
        try {
            const request = new HttpRequests();
            const response = await request.get(URLS.userSubscriptionHistory);

            if (response.status === 200) {
                setSubscriptionHistory(response.data);
            } 
        } catch (error) {
            console.error("Error fetching subscription history:", error);
        }
    };

    const formatStatus = (status) => {
        if (!status) return "";
        if (status.toLowerCase() === "cancel") return "Cancelled";
        return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
    };

    const capitalizeFirst = (text) => {
        if (!text) return "";
        return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    };

    const getDiscountText = (subs) => {
        if (!subs.discounts || subs.discounts.length === 0) return null;
        return subs.discounts.map((d, i) => {
            if (d.type === "flat") return `$${d.value} OFF`;
            if (d.type === "discount" || d.type === "percentage")
            return `${d.value}% OFF`;
            return null;
        }).join(" + ");
    };

    const getExpiryText = (subs) => {
        const planDiscount = subs.discounts?.find(d => d.source === "plan");
        if (!planDiscount?.valid_date) return null;
        return new Date(planDiscount.valid_date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const toAmount = (value) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    };

    const formatCurrency = (value) => `$${toAmount(value).toFixed(2)}`;

    const getPlanPrice = (plan) => toAmount(plan?.price);

    const getOriginalPrice = (plan) => toAmount(plan?.original_price ?? plan?.price);

    const getPlanDiscountAmount = (plan) => Math.max(getOriginalPrice(plan) - getPlanPrice(plan), 0);

    const getDiscountValue = (plan, source) => {
        const discount = plan?.discounts?.find((item) => item.source === source);
        return discount?.amount ?? discount?.discount_amount ?? discount?.value ?? 0;
    };

    const getReferralDiscountAmount = (plan) => {
        if (!plan || data?.userPaidDiscount === true) return 0;
        if (plan.referral_discount_amount !== undefined) return toAmount(plan.referral_discount_amount);
        if (plan.referral_discount !== undefined) return toAmount(plan.referral_discount);
        if (plan.referral_discount_percent !== undefined) {
            return parseFloat(((getPlanPrice(plan) * toAmount(plan.referral_discount_percent)) / 100).toFixed(2));
        }
        return toAmount(getDiscountValue(plan, "referral"));
    };

    const getPriceBreakdown = (plan, appliedPromo = promoData) => {
        const originalPrice = getOriginalPrice(plan);
        const planPrice = getPlanPrice(plan);
        const planDiscount = getPlanDiscountAmount(plan);
        const referralDiscount = appliedPromo ? 0 : getReferralDiscountAmount(plan);
        const couponDiscount = appliedPromo
            ? toAmount(appliedPromo.final_discount || appliedPromo.coupon_discount)
            : 0;
        const appliedOffer = couponDiscount > 0 ? "COUPON" : (referralDiscount > 0 ? "REFERRAL" : appliedPromo?.discount_type || null);
        const finalAmount = appliedPromo
            ? Math.max(planPrice - couponDiscount, 0)
            : Math.max(planPrice - referralDiscount, 0);

        return {
            originalPrice,
            planPrice,
            planDiscount,
            referralDiscount,
            couponDiscount,
            finalAmount,
            appliedOffer,
            totalSavings: Math.max(originalPrice - finalAmount, 0),
        };
    };

    const resetCoupon = () => {
        const breakdown = getPriceBreakdown(selectedPlan, null);
        setPromoData(null);
        setCouponCode("");
        setCouponError("");
        setFinalPrice(breakdown.finalAmount);
    };

    const renderFeature = (label) => (
        <ListItem sx={{ px: 0, py: 0.7 }} key={label}>
            <ListItemIcon sx={{ minWidth: 34 }}>
                <Box
                    sx={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        backgroundColor: "#eef2ff",
                        color: "#4f46e5",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 800,
                    }}
                >
                    ✓
                </Box>
            </ListItemIcon>
            <ListItemText primary={label} primaryTypographyProps={{ fontSize: 15, color: "#374151", fontWeight: 500 }} />
        </ListItem>
    );

    const getPlanFeatures = (subs) => [
        `Find Me Searches: ${subs.price === 0 ? "30" : "Unlimited"}`,
        `Maximum Albums: ${subs.maximum_albums === 0 ? "Unlimited" : subs.maximum_albums}`,
        `Maximum Events: ${subs.maximum_events === 0 ? "Unlimited" : subs.maximum_events}`,
        "Blink Eye Detection: One-time use per album",
        subs.maximum_storage === 0
            ? "Monthly Image Upload limit (GB): Unlimited"
            : `Monthly Image Upload limit (GB): ${subs.maximum_storage} GB`,
        `Monthly Image Upload limit (count): ${subs.maximum_uploads === 0 ? "Unlimited" : subs.maximum_uploads}`,
        subs.storage === 0 ? "Maximum Storage: Unlimited" : `Maximum Storage: ${subs.storage} GB`,
    ];

    return (
        <Container sx={{ textAlign: 'center', py: 2 }}>
            {isloading && (
                <Loader />
            )}
            <Box sx={{
                position: 'relative',
                px: { xs: 2, sm: 3, md: 6 },
                py: { xs: 2, sm: 3 },
                maxWidth: "100%",
                width: { xs: "100%", sm: "90%", md: "900px" },
                margin: "0 auto",
            }}>
                {planShow ? (
                    <>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                            <Button
                                onClick={() => setPlanShow(false)}
                                startIcon={<ArrowBackIcon />}
                                variant="text"
                                sx={{ fontWeight: 'bold', color: '#0a475e' }}
                            >
                                Back
                            </Button>
                        </Box>
                        <Box sx={{ textAlign: "center", mb: 5 }}>
                            <Typography variant="h3" fontWeight={800} sx={{ color: "#111827", mb: 1 }}>
                                Choose Your Plan
                            </Typography>
                            <Typography variant="h6" sx={{ color: "#6b7280", fontWeight: 400 }}>
                                Flexible pricing with referral discounts and premium features.
                            </Typography>
                        </Box>
                        <Grid container spacing={2} justifyContent="center">
                            {data && data.subscriptions && data.subscriptions.map((subs, index) => (
                                <Grid item xs={12} md={6} lg={4} key={subs.id || index}>
                                    {(() => {
                                        const breakdown = getPriceBreakdown(subs, null);
                                        const isCurrentPlan = subs.id === currentSubscriptionId;
                                        const isPopular = index === 1;
                                        const discountText = getDiscountText(subs);
                                        const description = subs.description || "Perfect for photographers who want reliable image galleries and matching features.";

                                        return (
                                            <Card
                                                elevation={0}
                                                sx={{
                                                    height: "100%",
                                                    borderRadius: "24px",
                                                    p: 0,
                                                    position: "relative",
                                                    overflow: "hidden",
                                                    border: isPopular ? "2px solid #4f46e5" : "1px solid #e5e7eb",
                                                    boxShadow: "0 10px 40px rgba(0, 0, 0, 0.08)",
                                                    transition: "all 0.3s ease",
                                                    "&:hover": {
                                                        transform: "translateY(-8px)",
                                                        boxShadow: "0 20px 60px rgba(0, 0, 0, 0.12)",
                                                        cursor: "pointer",
                                                    },
                                                }}
                                            >
                                                {isPopular && (
                                                    <Box
                                                        sx={{
                                                            position: "absolute",
                                                            top: 18,
                                                            right: 18,
                                                            backgroundColor: "#4f46e5",
                                                            color: "white",
                                                            px: 1.8,
                                                            py: 0.8,
                                                            borderRadius: "999px",
                                                            fontSize: 12,
                                                            fontWeight: 800,
                                                        }}
                                                    >
                                                        MOST POPULAR
                                                    </Box>
                                                )}

                                                <CardContent sx={{ p: 4, textAlign: "left" }}>
                                                    <Typography variant="h4" fontWeight={800} sx={{ color: "#111827", mb: 1, pr: isPopular ? 14 : 0 }}>
                                                        {capitalizeFirst(subs.name)}
                                                    </Typography>
                                                    <Typography sx={{ color: "#6b7280", mb: 3, minHeight: 44 }}>
                                                        {description.split(" ").slice(0, 18).join(" ")}
                                                        {description.split(" ").length > 18 ? "..." : ""}
                                                    </Typography>

                                                    <Box sx={{ mb: 2.5 }}>
                                                        {breakdown.planDiscount > 0 && !showOriginalOnly && (
                                                            <Typography sx={{ color: "#9ca3af", textDecoration: "line-through", fontSize: 20, mb: 0.5 }}>
                                                                {formatCurrency(breakdown.originalPrice)}/month
                                                            </Typography>
                                                        )}
                                                        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
                                                            <Typography variant="h2" fontWeight={800} sx={{ color: "#111827", lineHeight: 1 }}>
                                                                {formatCurrency(breakdown.finalAmount)}
                                                            </Typography>
                                                            <Typography sx={{ color: "#6b7280", fontSize: 18 }}>/month</Typography>
                                                        </Box>
                                                        {breakdown.totalSavings > 0 && (
                                                            <Typography sx={{ color: "#047857", fontWeight: 700, mt: 1 }}>
                                                                You save {formatCurrency(breakdown.totalSavings)}
                                                            </Typography>
                                                        )}
                                                        {getExpiryText(subs) && (
                                                            <Typography variant="caption" sx={{ color: "#d32f2f", display: "block", mt: 0.5 }}>
                                                                Offer ends: {getExpiryText(subs)}
                                                            </Typography>
                                                        )}
                                                    </Box>

                                                    {(discountText || breakdown.referralDiscount > 0) && (
                                                        <Box
                                                            sx={{
                                                                backgroundColor: "#ecfdf5",
                                                                color: "#047857",
                                                                px: 2,
                                                                py: 1.5,
                                                                borderRadius: "14px",
                                                                mb: 3,
                                                                fontWeight: 700,
                                                                fontSize: 14,
                                                                border: "1px solid #a7f3d0",
                                                            }}
                                                        >
                                                            {breakdown.referralDiscount > 0
                                                                ? `Referral discount applied: ${formatCurrency(breakdown.referralDiscount)} off`
                                                                : discountText}
                                                        </Box>
                                                    )}

                                                    <List dense disablePadding sx={{ mb: 3 }}>
                                                        {getPlanFeatures(subs).map(renderFeature)}
                                                    </List>

                                                    <Button
                                                        variant="contained"
                                                        disabled={data?.disableSubscriptions === true || isCurrentPlan}
                                                        onClick={() => handleSubscribeClick(subs)}
                                                        fullWidth
                                                        sx={{
                                                            py: 1.7,
                                                            borderRadius: "14px",
                                                            fontSize: 16,
                                                            fontWeight: 800,
                                                            background: isPopular ? "linear-gradient(135deg, #4f46e5, #7c3aed)" : "#111827",
                                                            "&:hover": {
                                                                background: isPopular ? "linear-gradient(135deg, #4338ca, #6d28d9)" : "#1f2937",
                                                            },
                                                        }}
                                                    >
                                                        {isCurrentPlan ? "Subscribed" : "Get Started"}
                                                    </Button>
                                                </CardContent>
                                            </Card>
                                        );
                                    })()}
                                </Grid>
                            ))}
                        </Grid>
                    </>
                ) : (
                        <>
                            {currentPlan ? (
                                <Card
                                    elevation={0}
                                    sx={{
                                        mb: 4,
                                        backgroundColor: '#ffff',
                                        border: '2px solid #0a475e',
                                        position: 'relative',
                                        textAlign: 'left',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <CardContent sx={{ position: 'relative' }}>
                                        {/* Top-right Start-End Date */}
                                        <Box sx={{ position: 'absolute', top: 16, right: 16, p: 0.5, borderRadius: 1, backgroundColor: '#0a475e', }}>
                                            <Typography variant="body2" fontWeight="bold" color="white">
                                                {formatDate(startDate)} – {formatDate(endDate)}
                                            </Typography>
                                        </Box>

                                        {/* Main Layout */}
                                        <Grid container justifyContent="space-between">
                                            {/* Left Section: Plan Details */}
                                            <Grid item xs={12} md={8}>
                                                <Box sx={{ borderLeft: (theme) => `3px solid #0a475e`, pl: 2 }}>
                                                    <Typography variant="h5" sx={{ color: "#0a475e" }} fontWeight="bold" gutterBottom>
                                                        {capitalizeFirst(currentPlan.name)}
                                                    </Typography>
                                                </Box>
                                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                                    {currentPlan.description || "No description provided."}
                                                </Typography>
                                                <Typography variant="body1">
                                                    <Typography component="span" fontWeight="bold" color="text.secondary">
                                                        Maximum Albums:
                                                    </Typography>{' '}
                                                    <Typography component="span" color="text.secondary">
                                                        {currentPlan.maximum_albums === 0 ? 'Unlimited' : currentPlan.maximum_albums}
                                                    </Typography>
                                                </Typography>
                                                <Typography variant="body1">
                                                    <Typography component="span" fontWeight="bold" color="text.secondary">
                                                        Maximum Events:
                                                    </Typography>{' '}
                                                    <Typography component="span" color="text.secondary">
                                                        {currentPlan.maximum_events === 0 ? 'Unlimited' : currentPlan.maximum_events}
                                                    </Typography>
                                                </Typography>
                                                <Typography variant="body1">
                                                    <Typography component="span" fontWeight="bold" color="text.secondary">
                                                        Find Me Searches:
                                                    </Typography>{' '}
                                                    <Typography component="span" color="text.secondary">
                                                        {currentPlan.price === 0 ? '30' : 'Unlimited'}
                                                    </Typography>
                                                </Typography>
                                                <Typography variant="body1">
                                                    <Typography component="span" fontWeight="bold" color="text.secondary">
                                                        Blink Eye Detection :
                                                    </Typography>{' '}
                                                    <Typography component="span" color="text.secondary">
                                                        One-time use per album
                                                    </Typography>
                                                </Typography>
                                                <Typography variant="body1">
                                                    <Typography component="span" fontWeight="bold" color="text.secondary">
                                                        Monthly Image Upload limit (GB):
                                                    </Typography>{' '}
                                                    <Typography component="span" color="text.secondary">
                                                        {currentPlan.maximum_storage === 0 ? 'Unlimited' : `${currentPlan.maximum_storage} GB`}
                                                    </Typography>
                                                </Typography>
                                                <Typography variant="body1">
                                                    <Typography component="span" fontWeight="bold" color="text.secondary">
                                                        Monthly Image Upload limit (count):
                                                    </Typography>{' '}
                                                    <Typography component="span" color="text.secondary">
                                                        {currentPlan.maximum_uploads === 0 ? 'Unlimited' : `${currentPlan.maximum_uploads}`}
                                                    </Typography>
                                                </Typography>
                                                <Typography variant="body1">
                                                    <Typography component="span" fontWeight="bold" color="text.secondary">
                                                        Maximum Storage:
                                                    </Typography>{' '}
                                                    <Typography component="span" color="text.secondary">
                                                        {currentPlan.storage === 0 ? 'Unlimited' : `${currentPlan.storage} GB`}
                                                    </Typography>
                                                </Typography>
                                            </Grid>
                                        </Grid>
                                        {/* Right Section: Change Plan Button (bottom right) */}
                                        <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}>
                                            <Button
                                                variant="outlined"
                                                color="success"
                                                sx={{
                                                    marginRight: '10px',
                                                    borderColor: '#0a475e',
                                                    color: '#0a475e',
                                                    fontWeight: 'bold',
                                                    mt: { xs: 2, md: 0 }
                                                }}
                                                onClick={() => setPlanShow(true)}
                                            >
                                                Change Plan
                                            </Button>
                                            {status === 'active' && (
                                                <Button
                                                    variant="outlined"
                                                    color="warning"
                                                    sx={{
                                                        marginRight: '10px',
                                                        borderColor: '#ff9800',
                                                        color: '#ff9800',
                                                        fontWeight: 'bold',
                                                        mt: { xs: 2, md: 0 }
                                                    }}
                                                    onClick={() => { setStatusAction('pause'); setStatusModal(true); }}
                                                >
                                                    Pause
                                                </Button>
                                            )}
                                            {status === 'pause' && (
                                                <Button
                                                    variant="outlined"
                                                    color="success"
                                                    sx={{
                                                        marginRight: '10px',
                                                        borderColor: '#4caf50',
                                                        color: '#4caf50',
                                                        fontWeight: 'bold',
                                                        mt: { xs: 2, md: 0 }
                                                    }}
                                                    onClick={() => { setStatusAction('active'); setStatusModal(true); }}
                                                >
                                                    Resume
                                                </Button>
                                            )}
                                            {currentPlan.slug !== URLS.FREE_SUBSCRIPTION_SLUG && (
                                                <Button
                                                    variant="outlined"
                                                    color="error"
                                                    sx={{
                                                        borderColor: '#e64b1cff',
                                                        color: '#e64b1cff',
                                                        fontWeight: 'bold',
                                                        mt: { xs: 2, md: 0 }
                                                    }}
                                                    disabled={status === 'cancel'}
                                                    onClick={() => setCancelModal(true)}
                                                >
                                                    {status === 'cancel' ? 'Cancelled' : 'Cancel'}
                                                </Button>
                                            )}
                                        </Grid>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}>
                                    <Button
                                        variant="outlined"
                                        color="success"
                                        sx={{
                                            marginRight: '10px',
                                            marginBottom: '10px',
                                            backgroundColor: '#0a475e',
                                            color: '#f6f6f7ff',
                                            fontWeight: 'bold',
                                            mt: { xs: 2, md: 0 }
                                        }}
                                        onClick={() => setPlanShow(true)}
                                    >
                                        Change Plan
                                    </Button>
                                </Grid>
                            )}

                            <Paper sx={{ width: "100%", overflow: "hidden" }}>
                                <TableContainer sx={{ maxHeight: 400 }}>
                                    <Table stickyHeader>
                                        <TableHead>
                                            <TableRow sx={{ "& > th": { backgroundColor: "#0a475e", color: "white" ,fontWeight: '600'} }}>
                                                <TableCell>#</TableCell>
                                                <TableCell>Name</TableCell>
                                                <TableCell>Date</TableCell>
                                                <TableCell>Price</TableCell>
                                                <TableCell>Status</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {paginatedData.map((sub, index) => (
                                                <TableRow key={sub.id} hover>
                                                    <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                                    {/* <TableCell>{index + 1}</TableCell> */}
                                                    <TableCell>{capitalizeFirst(sub.subscriptions?.name)}
                                                    </TableCell>
                                                    <TableCell>
                                                        {formatLocalDate(sub.started_at)} →{" "}
                                                        {sub.end_date ? formatLocalDate(sub.end_date) : "-"}
                                                    </TableCell>
                                                    <TableCell>
                                                        {sub.meta_data?.data?.[0]?.payments?.[0]?.amount
                                                            ? sub.meta_data.data[0].payments[0].amount.toLocaleString(
                                                                "en-IN",
                                                                { style: "currency", currency: "USD" }
                                                            )
                                                            : "—"}
                                                    </TableCell>
                                                    <TableCell>{formatStatus(sub.status)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <TablePagination
                                    rowsPerPageOptions={[10,25 ,50]}
                                    component="div"
                                    count={subscriptionHistory.length}
                                    rowsPerPage={rowsPerPage}
                                    page={page}
                                    onPageChange={handleChangePage}
                                    onRowsPerPageChange={handleChangeRowsPerPage}
                                />
                            </Paper>
                        </>
                )}
            </Box>


            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Confirm Subscribe</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to Subscribe  this plan?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)} color="error" variant="outlined"  >
                        No
                    </Button>
                    <Button onClick={() => { userSubscribe(); setOpenDialog(false) }} sx={{ backgroundColor: "#0a475e", '&:hover': { backgroundColor: "#083848" } }}  variant="contained">
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Cancel Subscription PLan */}
            <Dialog open={cancelModal} onClose={() => setCancelModal(false)}>
                <DialogTitle>Cancel </DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to Cancel this Subscription?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCancelModal(false)} color="error" variant="outlined"  >
                        No
                    </Button>
                    <Button onClick={() => { handleCancelSubscription() }} sx={{ backgroundColor: "#0a475e", '&:hover': { backgroundColor: "#083848" } }} variant="contained">
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>
            <Drawer
                anchor="right"
                open={couponModal}
                onClose={() => setCouponModal(false)}
                PaperProps={{
                    sx: {
                        width: { xs: "100%", sm: 380 },
                        backgroundColor: "#fff",
                        boxShadow: "-10px 0 40px rgba(0,0,0,0.15)",
                    },
                }}
            >
                {selectedPlan && (() => {
                    const breakdown = getPriceBreakdown(selectedPlan);
                    const hasReferral = breakdown.referralDiscount > 0;
                    const hasCoupon = breakdown.couponDiscount > 0;

                    return (
                        <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                            <Box
                                sx={{
                                    px: 2.25,
                                    py: 2,
                                    borderBottom: "1px solid #e5e7eb",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <Typography variant="h6" fontWeight={800} sx={{ color: "#111827", fontSize: 18 }}>
                                    {capitalizeFirst(selectedPlan.name)} Plan Summary
                                </Typography>
                                <Button
                                    onClick={() => setCouponModal(false)}
                                    sx={{
                                        minWidth: 34,
                                        height: 34,
                                        color: "#111827",
                                        fontSize: 24,
                                        lineHeight: 1,
                                    }}
                                >
                                    x
                                </Button>
                            </Box>

                            <Box sx={{ p: 2.5, overflowY: "auto", flexGrow: 1 }}>
                                <Box
                                    sx={{
                                        backgroundColor: "#f5fbfd",
                                        border: "1px solid #d8edf3",
                                        p: 2.25,
                                        borderRadius: "16px",
                                        mb: 2,
                                    }}
                                >
                                    {breakdown.originalPrice > breakdown.finalAmount && (
                                        <Typography sx={{ textDecoration: "line-through", color: "#94a3b8", fontSize: 14 }}>
                                            {formatCurrency(breakdown.originalPrice)}/month
                                        </Typography>
                                    )}
                                    <Typography sx={{ fontSize: 32, fontWeight: 900, color: "#0a475e", mt: 0.5, lineHeight: 1.1 }}>
                                        {formatCurrency(breakdown.finalAmount)}/month
                                    </Typography>
                                    {hasReferral && (
                                        <Typography sx={{ mt: 1.2, color: "#047857", fontSize: 13, fontWeight: 800 }}>
                                            Referral discount applied ({formatCurrency(breakdown.referralDiscount)} off)
                                        </Typography>
                                    )}
                                    {hasCoupon && (
                                        <Typography sx={{ mt: 1.2, color: "#6d28d9", fontSize: 13, fontWeight: 800 }}>
                                            Coupon discount applied ({formatCurrency(breakdown.couponDiscount)} off)
                                        </Typography>
                                    )}
                                </Box>

                                <Box
                                    sx={{
                                        border: "1px solid #e5e7eb",
                                        borderRadius: "16px",
                                        overflow: "hidden",
                                        mb: 2.5,
                                        backgroundColor: "#fff",
                                    }}
                                >
                                    <Box sx={{ px: 2, py: 1.5, backgroundColor: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
                                        <Typography variant="subtitle1" fontWeight={900} sx={{ color: "#111827" }}>
                                            Pricing Breakdown
                                        </Typography>
                                    </Box>
                                    <Box className="price-breakdown-box">
                                        <Typography className="price-breakdown-title">Original price</Typography>
                                        <Typography className="price-breakdown-price">{formatCurrency(breakdown.originalPrice)}</Typography>
                                    </Box>
                                    {breakdown.planDiscount > 0 && (
                                        <Box className="price-breakdown-box" sx={{ backgroundColor: "#f0fdf4" }}>
                                            <Typography className="price-breakdown-title">Plan discount</Typography>
                                            <Typography className="price-breakdown-price">- {formatCurrency(breakdown.planDiscount)}</Typography>
                                        </Box>
                                    )}
                                    <Box className="price-breakdown-box">
                                        <Typography className="price-breakdown-title">Plan price</Typography>
                                        <Typography className="price-breakdown-price">{formatCurrency(breakdown.planPrice)}</Typography>
                                    </Box>
                                    {hasReferral && (
                                        <Box className="price-breakdown-box" sx={{ backgroundColor: "#ecfdf5" }}>
                                            <Box>
                                                <Typography className="price-breakdown-title">Referral discount</Typography>
                                                <Typography className="price-breakdown-subtitle">First paid subscription only</Typography>
                                            </Box>
                                            <Typography sx={{ color: "#047857", fontWeight: 900 }}>- {formatCurrency(breakdown.referralDiscount)}</Typography>
                                        </Box>
                                    )}
                                    {hasCoupon && (
                                        <Box className="price-breakdown-box" sx={{ backgroundColor: "#f5f3ff" }}>
                                            <Box>
                                                <Typography sx={{ color: "#6d28d9", fontSize: 14, fontWeight: 900 }}>Coupon discount</Typography>
                                                <Typography sx={{ color: "#7c3aed", fontSize: 12 }}>Overrides referral discount</Typography>
                                            </Box>
                                            <Typography sx={{ color: "#6d28d9", fontWeight: 900 }}>- {formatCurrency(breakdown.couponDiscount)}</Typography>
                                        </Box>
                                    )}
                                    <Divider sx={{ borderColor: "#e5e7eb" }} />
                                    <Box className="price-breakdown-box" sx={{ backgroundColor: "#0a475e" }}>
                                        <Typography sx={{ color: "#fff", fontWeight: 900 }}>Final payable</Typography>
                                        <Typography sx={{ color: "#fff", fontWeight: 900, fontSize: 20 }}>{formatCurrency(breakdown.finalAmount)}</Typography>
                                    </Box>
                                </Box>

                                <Box
                                    display="flex"
                                    justifyContent="space-between"
                                    alignItems="center"
                                    sx={{
                                        backgroundColor: "#fff7ed",
                                        color: "#c2410c",
                                        border: "1px solid #fed7aa",
                                        borderRadius: "12px",
                                        px: 2,
                                        py: 1.25,
                                        mb: 2.5,
                                    }}
                                >
                                    <Typography sx={{ fontSize: 14, fontWeight: 900 }}>Total savings</Typography>
                                    <Typography sx={{ fontSize: 16, fontWeight: 900 }}>{formatCurrency(breakdown.totalSavings)}</Typography>
                                </Box>

                                <Typography variant="subtitle1" fontWeight={800} sx={{ color: "#111827", mb: 1 }}>
                                    Coupon Code
                                </Typography>
                                <Typography variant="body2" sx={{ color: "#6b7280", mb: 1.5 }}>
                                    A coupon replaces the referral discount for this transaction.
                                </Typography>
                                <Box className="price-breakdown-box" gap={1} sx={{ mb: promoData || couponError ? 1 : 2.5 }}>
                                    <TextField
                                        size="small"
                                        fullWidth
                                        value={couponCode}
                                        disabled={!!promoData}
                                        onChange={(e) => {
                                            setCouponCode(e.target.value);
                                            setCouponError("");
                                        }}
                                        placeholder="Enter coupon code"
                                    />
                                    <Button
                                        variant="contained"
                                        onClick={applyCoupon}
                                        disabled={!!promoData}
                                        sx={{
                                            backgroundColor: promoData ? "#27d830" : "#111827",
                                            borderRadius: "0px",
                                            // px: 2,
                                            fontWeight: 800,
                                        }}
                                    >
                                        {promoData ? "Applied" : "Apply"}
                                    </Button>
                                </Box>
                                {promoData && (
                                    <Button
                                        variant="text"
                                        onClick={resetCoupon}
                                        sx={{ p: 0, mb: 2, color: "#4f46e5", fontWeight: 800 }}
                                    >
                                        Remove coupon
                                    </Button>
                                )}
                                {couponError && (
                                    <Typography color="error" mb={2}>
                                        {couponError}
                                    </Typography>
                                )}

                                <Button
                                    variant="contained"
                                    fullWidth
                                    sx={{
                                        mt: 1.5,
                                        py: 1.7,
                                        backgroundColor: "#4f46e5",
                                        borderRadius: "12px",
                                        fontWeight: 800,
                                        "&:hover": { backgroundColor: "#4338ca" },
                                    }}
                                    onClick={() => {
                                        setFinalPrice(breakdown.finalAmount);
                                        userSubscribe();
                                        // setCouponModal(false);
                                    }}
                                >
                                    Continue to Checkout
                                </Button>
                            </Box>
                        </Box>
                    );
                })()}
            </Drawer>
            {/* Feedback Form Dialog */}
            <Dialog open={feedbackModal} onClose={() => setFeedbackModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Feedback</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                            Why are you cancelling?
                        </Typography>
                        <RadioGroup
                            value={feedbackType}
                            onChange={(e) => setFeedbackType(e.target.value)}
                            sx={{ mb: 3 }}
                        >
                            <FormControlLabel
                                value="too_expensive"
                                control={<Radio />}
                                label="Too expensive"
                            />
                            <FormControlLabel
                                value="missing_features"
                                control={<Radio />}
                                label="Missing features"
                            />
                            <FormControlLabel
                                value="poor_performance"
                                control={<Radio />}
                                label="Poor performance"
                            />
                            <FormControlLabel
                                value="not_using"
                                control={<Radio />}
                                label="Not using the service"
                            />
                            <FormControlLabel
                                value="other"
                                control={<Radio />}
                                label="Other"
                            />
                        </RadioGroup>

                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Additional Comments"
                            placeholder="Please share any additional feedback or suggestions..."
                            value={feedbackDescription}
                            onChange={(e) => setFeedbackDescription(e.target.value)}
                            variant="outlined"
                            required
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setFeedbackModal(false)} color="primary" variant="outlined">
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleSubmitFeedback} 
                        sx={{ backgroundColor: "#0a475e", '&:hover': { backgroundColor: "#083848" } }} 
                        variant="contained"
                    >
                        Submit Feedback
                    </Button>
                </DialogActions>
            </Dialog>
            {/* pause or active subscription modal */}
            <Dialog open={statusModal} onClose={() => setStatusModal(false)}>
                <DialogTitle>{statusAction === 'active' ? 'Activate Subscription' : 'Pause Subscription'}</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to {statusAction === 'active' ? 'activate' : 'pause'} this subscription?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setStatusModal(false)} color="error" variant="outlined">
                        No
                    </Button>
                    <Button onClick={() => { handleUpdateSubscriptionStatus(); }} sx={{ backgroundColor: "#0a475e", '&:hover': { backgroundColor: "#083848" } }} variant="contained">
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>

    );
}

export default UserSubscription;
