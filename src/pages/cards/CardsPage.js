import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
    Container,
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Stack,
    Chip,
    Grid,
} from "@mui/material";
import { AddIcon } from "../../utils/icons";
import { SnackbarContext } from "../../context/SnackbarProvider";
import HttpRequests from "../../utils/HttpRequests";
import URLS from "../../utils/constant";
import Loader from "../../components/Loader/loader";

const getCurrentUserId = (currentUser) =>
    currentUser?.id || currentUser?.user_id || currentUser?.user?.id || currentUser?.data?.id;

const getCardIdentifier = (card) =>
    card?.cardId || card?.id || card?.maskedNumber || `${card?.brand || "card"}-${card?.last4 || "0000"}`;

const extractCheckoutToken = (payload) =>
    payload?.data?.data?.helcim_checkoutToken ||
    payload?.data?.helcim_checkoutToken ||
    payload?.helcim_checkoutToken ||
    payload?.data?.data?.helcim_checkout_token ||
    payload?.data?.helcim_checkout_token ||
    payload?.helcim_checkout_token ||
    payload?.data?.data?.checkoutToken ||
    payload?.data?.checkoutToken ||
    payload?.checkoutToken ||
    payload?.data?.data?.token ||
    payload?.data?.token ||
    payload?.token;

const normalizeCards = (payload) => {
    const rawCards =
        payload?.data?.cards ||
        payload?.data?.saved_cards ||
        payload?.data?.savedCards ||
        payload?.cards ||
        payload?.saved_cards ||
        payload?.savedCards ||
        payload?.payment_methods ||
        payload?.data?.payment_methods ||
        [];

    if (!Array.isArray(rawCards)) {
        return [];
    }

    return rawCards.map((card, index) => ({
        id: card.card_id || card.id || `card-${index + 1}`,
        cardId: card.card_id || card.id || `card-${index + 1}`,
        brand: card.brand || card.card_type || card.scheme || "Card",
        last4: String(card.last4 || card.last_four || card.masked_number?.slice(-4) || "0000"),
        maskedNumber: card.masked_number || `**** **** **** ${String(card.last4 || card.last_four || "0000")}`,
        holderName: card.card_holder_name || card.cardholder_name || card.name || "Card Holder",
        expiryDisplay: card.expiry || "Not available",
        isDefault: Boolean(card.is_default ?? card.isDefault ?? card.default),
    }));
};

const getActiveCardId = (payload) => {
    const normalizedCards = normalizeCards(payload);
    const activeCard = normalizedCards.find((card) => card.isDefault);
    return activeCard?.cardId ?? null;
};

const getBrandBadgeStyle = () => {
    return {
        backgroundColor: "#f5f5f5",
        color: "#0a475e",
        border: "1px solid #d6dbe1",
    };
};

const CardsPage = () => {
    const { showMessage } = useContext(SnackbarContext);
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(false);
    const [cardsLoaded, setCardsLoaded] = useState(false);
    const showMessageRef = useRef(showMessage);

    useEffect(() => {
        showMessageRef.current = showMessage;
    }, [showMessage]);

    const fetchCards = useCallback(async ({ useLoader = true, showError = true } = {}) => {
        if (useLoader) {
            setLoading(true);
            setCardsLoaded(false);
        }

        try {
            const request = new HttpRequests();
            const currentUser = request.getUser();
            const userId = getCurrentUserId(currentUser);

            if (!userId) {
                setCards([]);
                if (showError) {
                    showMessageRef.current("User ID not found for card lookup.", "error");
                }
                return [];
            }

            const response = await request.get(URLS.getCards, {
                user_id: userId,
            });

            const normalizedCards = normalizeCards(response);
            setCards(normalizedCards);
            return normalizedCards;
        } catch (error) {
            console.error("Error fetching cards:", error);
            setCards([]);
            if (showError) {
                showMessageRef.current("Unable to load saved cards.", "error");
            }
            return [];
        } finally {
            if (useLoader) {
                setLoading(false);
                setCardsLoaded(true);
            }
        }
    }, []);

    useEffect(() => {
        fetchCards();
    }, [fetchCards]);

    const handleSetDefault = async (cardId) => {
        try {
            setLoading(true);
            const request = new HttpRequests();
            const currentUser = request.getUser();
            const userId = getCurrentUserId(currentUser);

            if (!userId) {
                showMessage("User ID not found for card lookup.", "error");
                return;
            }

            const response = await request.put(URLS.setDefaultCard, {
                user_id: userId,
                card_id: cardId,
            });

            await fetchCards({ useLoader: false, showError: false });
            showMessage(response?.message || "Default card updated.", "success");
        } catch (error) {
            console.error("Error updating default card:", error);
            showMessage(error?.message || error?.error || "Unable to update default card.", "error");
        } 
        finally {
            setLoading(false);
        }
    };

    const handleRemove = async (cardId) => {
        try {
            setLoading(true);
            const request = new HttpRequests();
            const currentUser = request.getUser();
            const userId = getCurrentUserId(currentUser);

            if (!userId) {
                showMessage("User ID not found for card deletion.", "error");
                return;
            }

            const response = await request.delete(URLS.deleteCard(cardId, userId));

            await fetchCards({ useLoader: false, showError: false });
            showMessage(response?.message || "Card deleted successfully.", "success");
            
        } catch (error) {
            console.error("Error deleting card:", error);

            const errorMessage =
                (error?.status === 400 &&
                    (error?.error ||
                        error?.data?.error ||
                        error?.message ||
                        error?.data?.message ||
                        "Default card cannot be deleted. Please set another card as default first.")) ||
                error?.message ||
                error?.error ||
                error?.data?.message ||
                error?.data?.error ||
                "Unable to delete card.";

            showMessage(errorMessage, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleAddCard = async () => {
        try {
            setLoading(true);
            const request = new HttpRequests();
            const currentUser = request.getUser();
            const userId = getCurrentUserId(currentUser);

            if (!userId) {
                showMessage("User ID not found for card setup.", "error");
                return;
            }

            const getCard = await request.get(URLS.getCards, {
                user_id: userId,
            });

            const activeOldCardId = getActiveCardId(getCard);

            const response = await request.post(URLS.getCards, {
                user_id: userId,
            });
            const checkoutToken = extractCheckoutToken(response);

            if (!checkoutToken) {
                showMessage("Unable to start secure card entry.", "error");
                return;
            }

            const popupWidth = Math.min(window.screen.availWidth - 80, 820);
            const popupHeight = Math.min(window.screen.availHeight - 80, 760);
            const left = window.screenX + Math.max(0, (window.outerWidth - popupWidth) / 2);
            const top = window.screenY + Math.max(0, (window.outerHeight - popupHeight) / 2);

            const popup = window.open(
                `${URLS.HELCIM_PAY_BASE_URL}/${checkoutToken}`,
                "helcim-card-popup",
                `width=${popupWidth},height=${popupHeight},left=${left},top=${top},resizable=yes,scrollbars=yes,toolbar=no,menubar=no,status=no,location=no`
            );

            if (!popup) {
                showMessage("Please allow popups to add your card securely.", "error");
                return;
            }

            popup.focus();

            const existingCardIds = new Set(cards.map((card) => getCardIdentifier(card)));
            let popupHandled = false;
            let isCheckingCards = false;

            const finalizePopupStatus = async (latestCards = null) => {
                if (popupHandled) {
                    return;
                }

                popupHandled = true;

                try {
                    const resolvedCards = latestCards || await fetchCards({ useLoader: false, showError: false });
                    setCardsLoaded(true);

                    const hasNewCard = resolvedCards.some(
                        (card) => !existingCardIds.has(getCardIdentifier(card))
                    );

                    if (hasNewCard) {
                        if (activeOldCardId) {
                            try {
                                await request.put(URLS.setDefaultCard, {
                                    user_id: userId,
                                    card_id: activeOldCardId,
                                });
                            } catch (restoreError) {
                                console.warn("Unable to restore previous default card:", restoreError);
                            }
                        }

                        await fetchCards({ useLoader: false, showError: false });
                        showMessage("Card saved successfully.", "success");

                        if (!popup.closed) {
                            popup.close();
                        }
                    } else {
                        showMessage("Card not added.", "info");
                    }
                } catch (finalizeError) {
                    showMessage("Card not added.", "info");
                }
            };

            const popupMonitor = window.setInterval(async () => {
                if (popupHandled || isCheckingCards) {
                    return;
                }

                isCheckingCards = true;

                try {
                    const latestCards = await fetchCards({ useLoader: false, showError: false });
                    const hasNewCard = latestCards.some(
                        (card) => !existingCardIds.has(getCardIdentifier(card))
                    );

                    if (hasNewCard || popup.closed) {
                        window.clearInterval(popupMonitor);
                        await finalizePopupStatus(latestCards);
                    }
                } finally {
                    isCheckingCards = false;
                }
            }, 1200);
        } catch (error) {
            console.error("Error starting add card flow:", error);
            showMessage(error?.message || error?.error || "Unable to open secure card entry.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container sx={{ textAlign: 'center', py: 2 }}>
            {loading && <Loader />}

            <Box
                sx={{
                    position: 'relative',
                    px: { xs: 2, sm: 3, md: 6 },
                    py: { xs: 2, sm: 3 },
                    maxWidth: "100%",
                    width: { xs: "100%", sm: "90%", md: "900px" },
                    margin: "0 auto",
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
                    <Box sx={{ textAlign: 'left' }}>
                        <Typography variant="h5" fontWeight="bold" sx={{ color: '#0a475e' }}>
                            Card List
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={handleAddCard}
                            disabled={loading}
                            sx={{ backgroundColor: '#0a475e', '&:hover': { backgroundColor: '#083848' } }}
                        >
                            Add Card
                        </Button>
                    </Box>
                </Box>

            {cards.length > 0 ? (
                <Grid container spacing={2}>
                    {cards.map((card) => (
                        <Grid item xs={12} md={6} key={card.id}>
                            <Card
                                elevation={1}
                                sx={{
                                    height: '100%',
                                    borderRadius: "8px",
                                    border: card.isDefault ? "1px solid #0a475e" : "1px solid #d6dbe1",
                                    backgroundColor: "#fff",
                                }}
                            >
                                <CardContent
                                    sx={{
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "space-between",
                                        minHeight: 170,
                                        gap: 2,
                                    }}
                                >
                                    <Box sx={{ textAlign: "left" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1, flexWrap: "wrap" }}>
                                            <Box
                                                sx={{
                                                    px: 1.25,
                                                    py: 0.5,
                                                    borderRadius: "6px",
                                                    fontWeight: "bold",
                                                    fontSize: "0.85rem",
                                                    ...getBrandBadgeStyle(card.brand),
                                                }}
                                            >
                                                {card.brand.toUpperCase()}
                                            </Box>
                                            <Typography variant="subtitle1" fontWeight="bold" sx={{ letterSpacing: "0.08em" }}>
                                                {card.maskedNumber}
                                            </Typography>
                                        </Box>

                                        <Typography variant="body2" sx={{ color: "#4c5b6a", fontWeight: 500 }}>
                                            {card.holderName}
                                        </Typography>
                                    </Box>

                                    <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                                        {card.isDefault ? (
                                            <Chip
                                                label="Default ✓"
                                                sx={{
                                                    backgroundColor: "#0a475e",
                                                    color: "#fff",
                                                    fontWeight: "bold",
                                                }}
                                            />
                                        ) : (
                                            <Button
                                                variant="contained"
                                                size="small"
                                                onClick={() => handleSetDefault(card.cardId)}
                                                sx={{
                                                    textTransform: "none",
                                                    backgroundColor: "#0a475e",
                                                    "&:hover": { backgroundColor: "#083848" },
                                                }}
                                            >
                                                Set Default
                                            </Button>
                                        )}

                                        <Button
                                            variant="outlined"
                                            size="small"
                                            onClick={() => handleRemove(card.cardId)}
                                            sx={{
                                                textTransform: "none",
                                                color: "#0a475e",
                                                borderColor: "#0a475e",
                                            }}
                                        >
                                            Remove
                                        </Button>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            ) : cardsLoaded ? (
                <Card variant="outlined" sx={{ borderRadius: "8px", borderColor: "#d6dbe1" }}>
                    <CardContent sx={{ textAlign: "left" }}>
                        <Typography variant="h6" fontWeight="bold" sx={{ color: "#0a475e" }}>
                            No cards available
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            No saved cards were returned from the API.
                        </Typography>
                    </CardContent>
                </Card>
            ) : null}
            </Box>
        </Container>
    );
};

export default CardsPage;
