
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth";

const API_URL = "import.meta.env.VITE_API_URL";

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const items = location.state?.items || [];

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    try {
      const user = getAuth().currentUser;

      if (!user) {
        navigate("/login");
        return;
      }

      if (items.length === 0) {
        setMessage("Your cart is empty. Please return to your cart.");
        return;
      }

      setLoading(true);
      setMessage("");

      // Load Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      // Get Firebase authentication token
      const token = await user.getIdToken();

      // Create Razorpay order through backend
      const orderResponse = await fetch(
        `${API_URL}/api/payment/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ items }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok || !orderData.success) {
        throw new Error(
          orderData.message || "Unable to create payment order"
        );
      }

      // Razorpay Checkout options
      const options = {
        key: orderData.key,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "Tech Space",
        description: "Purchase Products",
        order_id: orderData.order.id,

        prefill: {
          name: user.displayName || "",
          email: user.email || "",
        },

        theme: {
          color: "#9333ea",
        },

        handler: async (response) => {
          try {
            // Verify payment through backend
            const verifyResponse = await fetch(
              `${API_URL}/api/payment/verify-payment`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(response),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.message || "Payment verification failed"
              );
            }

            alert("Payment successful! Your order is confirmed.");
            navigate("/");
          } catch (error) {
            console.error("Verification error:", error);
            setMessage(error.message);
          }
        },

        modal: {
          ondismiss: () => {
            setMessage("Payment was cancelled.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setMessage(
          response.error.description || "Payment failed. Please try again."
        );
      });

      razorpay.open();
    } catch (error) {
      console.error("Payment error:", error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-md p-8 sm:p-12 text-center max-w-md w-full">
        <div className="text-5xl mb-4">💳</div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">
          Secure Payment
        </h1>

        <p className="text-gray-500 text-sm sm:text-base mb-6">
          Complete your purchase securely using Razorpay.
        </p>

        {message && (
          <p className="text-red-600 text-sm mb-4">
            {message}
          </p>
        )}

        <button
          onClick={handlePayment}
          disabled={loading || items.length === 0}
          className="w-full px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition font-medium disabled:opacity-60"
        >
          {loading ? "Processing..." : "Pay Now"}
        </button>

        <Link
          to="/cart"
          className="inline-block mt-4 text-purple-600 hover:text-purple-800 font-medium text-sm"
        >
          ← Back to Cart
        </Link>
      </div>
    </div>
  );
};

export default Payment;
