
const express = require("express");
const router = express.Router();
const crypto = require("crypto");

const razorpay = require("../config/razorpay");
const { db, auth } = require("../config/firebase");
const { FieldValue } = require("firebase-admin/firestore");

// Verify Firebase user
const verifyFirebaseToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const decodedToken = await auth.verifyIdToken(token);
    req.user = decodedToken;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Create Razorpay order
router.post("/create-order", verifyFirebaseToken, async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart items",
      });
    }

    let totalAmount = 0;
    const verifiedItems = [];

    for (const item of items) {
      const { productId, quantity } = item;

      if (
        typeof productId !== "string" ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity",
        });
      }

      // Fetch original product from Firestore
      const productRef = db.collection("products").doc(productId);
      const productSnap = await productRef.get();

      if (!productSnap.exists) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      const product = productSnap.data();

      // Convert "₹349" or 349 into a number
      const price = Number(
        String(product.price).replace(/[^\d.]/g, "")
      );

      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${product.name}`,
        });
      }

      totalAmount += Math.round(price * 100) * quantity;

      verifiedItems.push({
        productId,
        name: product.name,
        price: Math.round(price * 100),
        quantity,
      });
    }

    if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order amount",
      });
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: totalAmount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    // Save pending order in Firestore
    await db.collection("paymentOrders").doc(order.id).set({
      userId: req.user.uid,
      items: verifiedItems,
      amount: totalAmount,
      currency: "INR",
      status: "created",
      createdAt: FieldValue.serverTimestamp(),
    });

    res.status(200).json({
      success: true,
      order,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
});

// Verify Razorpay payment
router.post("/verify-payment", verifyFirebaseToken, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment details",
      });
    }

    // Find the pending order
    const orderRef = db.collection("paymentOrders").doc(razorpay_order_id);
    const orderSnap = await orderRef.get();

    if (!orderSnap.exists || orderSnap.data().userId !== req.user.uid) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const savedOrder = orderSnap.data();

    if (savedOrder.status === "paid") {
      return res.json({
        success: true,
        message: "Payment already verified",
      });
    }

    // Verify Razorpay signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Independently check payment status with Razorpay
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== savedOrder.amount
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured or does not match",
      });
    }

    // Mark order as paid
    await orderRef.update({
      status: "paid",
      paymentId: razorpay_payment_id,
      paidAt: FieldValue.serverTimestamp(),
    });

    res.json({
      success: true,
      message: "Payment verified successfully!",
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
});

module.exports = router;
