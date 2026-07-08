import URLS from "../../utils/constant";
import HttpRequests from "../../utils/HttpRequests";

const helcimPayment = (checkoutToken, showMessage, secretToken, subsId, navigate,issetloading, paymentOptions = {}) => {

    if (!checkoutToken || !secretToken || typeof window.appendHelcimPayIframe !== 'function') {
        showMessage("Payment gateway unavailable.", "error");
        return;
    }

    const pollSubscriptionStatus = async ({
        onSuccess,
        onTimeout
    }) => {
        const request = new HttpRequests();
        let attempts = 0;
        const maxAttempts = 6; // 1 minute
        issetloading(true);

        const intervalId = setInterval(async () => {
            attempts++;

            try {
                const res = await request.get(URLS.userSubscriptionFirstTime);
                console.log(`Polling subscription status where attempt ${attempts}:`, res); //todo test
                if (res?.status === 200 && res?.data?.subscription?.status === "active") {
                    clearInterval(intervalId);
                    issetloading(false);
                    onSuccess?.(res);
                }

                if (attempts >= maxAttempts) {
                    clearInterval(intervalId);
                    issetloading(false);
                    onTimeout?.();
                }
            } catch (err) {
                console.error("Polling error:", err);

                if (attempts >= maxAttempts) {
                    clearInterval(intervalId);
                    issetloading(false);
                    onTimeout?.();
                }
            }
        }, 10000);
    };

    const handlePaymentEvents = async (event) => {
        const identifier = `helcim-pay-js-${checkoutToken}`;
        if (event.data.eventName === identifier) {
            const status = event.data.eventStatus;
            const message = event.data.eventMessage;

            const removeIframe = () => {
                const frame = document.getElementById('helcimPayIframe');
                if (frame instanceof HTMLIFrameElement) {
                    frame.remove();
                }
            };

            if (status === "SUCCESS") {
                console.log("Transaction success!", message);
                const parsed = JSON.parse(message);
                const hashed = parsed.data.hash;
                const transactionData = parsed.data.data;

                try {
                    const request = new HttpRequests();
                    const body = {
                        data: transactionData,
                        hash: hashed,
                        checkoutToken: checkoutToken,
                        secretToken: secretToken,
                        subscription_plan_id: subsId,
                        price: paymentOptions.price,
                        promotionId: paymentOptions.promotionId,
                    }
                    const response = await request.post(URLS.validationcheck, body);
                    if (response?.status === 200) {
                        pollSubscriptionStatus({
                            onSuccess: () => {
                                showMessage("Subscription activated successfully!", "success");
                                navigate("/events");
                            },
                            onTimeout: () => {
                                showMessage(
                                    "Your subscription is being processed. It may take a moment to activate.",
                                    "info"
                                );
                            }
                        });
                    } else {
                        console.warn("Payment validation failed. Full result:", response);
                        showMessage(response?.message || "Payment verification failed.", "error");
                    }
                } catch (err) {
                    console.error("Error validating transaction:", err);
                    showMessage("Payment validation error.", "error");
                } finally {
                    removeIframe();
                }
            } else if (status === "ABORTED") {
                console.error("Transaction aborted!", message);
                showMessage("Payment declined. Please try again.", "error");
                removeIframe();
            } else if (status === "HIDE") {
                console.warn("Payment modal closed.");
                showMessage("Payment not completed.", "info");
                removeIframe();
            }
        }
    };

    window.addEventListener("message", handlePaymentEvents);
    window.appendHelcimPayIframe(checkoutToken, true); // true = allowExit
}

export default helcimPayment;