const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  outTradeNo: { type: String, required: true, unique: true }, // Unique order ID for Telebirr
  totalAmount: { type: Number, required: true },
  subject: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Completed", "Failed"], default: "Pending" },
  telebirrResponse: { type: Object },
}, { timestamps: true });

module.exports = mongoose.model("Transaction", transactionSchema);