const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const axios = require("axios");
const Transaction = require("../models/Transaction");
const { protect } = require("../middleware/authMiddleware");

router.post("/telebirr/pay", protect, async (req, res) => {
  try {
    const { amount, subject } = req.body;
    const outTradeNo = "DOC" + Date.now() + Math.floor(Math.random() * 1000);

    // 1. Save pending transaction in MongoDB
    await Transaction.create({
      patient: req.user._id,
      outTradeNo,
      totalAmount: amount,
      subject: subject || "Medical Consultation Fee",
      status: "Pending",
    });

    // 2. Check if we are running in local simulation mode
    // (Set USE_TELEBIRR_SANDBOX=true in your .env if you want to test live sandbox, otherwise it simulates locally)
    const isLocalSimulation = process.env.NODE_ENV !== "production" && process.env.USE_TELEBIRR_SANDBOX !== "true";

    if (isLocalSimulation) {
      // Local testing redirect URL
      const checkoutUrl = `http://localhost:5173/patient/billing?status=success&order=${outTradeNo}`;
      
      return res.status(200).json({
        success: true,
        checkoutUrl: checkoutUrl,
        outTradeNo: outTradeNo,
      });
    }

    // 3. Live Production / Sandbox Telebirr API call
    const payload = {
      appId: process.env.TELEBIRR_APP_ID,
      appKey: process.env.TELEBIRR_APP_KEY,
      merchantCode: process.env.TELEBIRR_MERCHANT_CODE,
      shortCode: process.env.TELEBIRR_SHORT_CODE,
      nonce: crypto.randomBytes(16).toString("hex"),
      notifyUrl: `${process.env.BACKEND_URL}/api/billing/telebirr/notify`,
      outTradeNo,
      returnUrl: `${process.env.FRONTEND_URL}/patient/billing?status=success`,
      subject: subject || "Medical Consultation Fee",
      timeoutExpress: "30",
      timestamp: Date.now().toString(),
      totalAmount: amount.toString(),
    };

    const telebirrResponse = await axios.post(
      "https://app.ethiotelecom.et:2121/payment/web/createOrder", 
      payload
    );

    if (telebirrResponse.data && telebirrResponse.data.code === 0) {
      return res.status(200).json({
        success: true,
        checkoutUrl: telebirrResponse.data.data.toUrl,
        outTradeNo,
      });
    } else {
      return res.status(400).json({ 
        success: false, 
        message: "Failed to initialize Telebirr payment", 
        err: telebirrResponse.data 
      });
    }

  } catch (error) {
    console.error("Telebirr Route Crash Error:", error.message);
    return res.status(500).json({ 
      success: false, 
      message: "Server error processing payment", 
      error: error.message 
    });
  }
});

// Webhook Notification Endpoint (Called by Telebirr servers)
router.post("/telebirr/notify", async (req, res) => {
  try {
    const { outTradeNo, status } = req.body;

    if (status === "Completed" || status === "SUCCESS") {
      await Transaction.findOneAndUpdate(
        { outTradeNo },
        { status: "Completed", telebirrResponse: req.body }
      );
    }

    return res.status(200).json({ message: "Notification received" });
  } catch (error) {
    console.error("Webhook Error:", error);
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;