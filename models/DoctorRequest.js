const mongoose = require("mongoose");

const doctorRequestSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    note: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

doctorRequestSchema.index({ patient: 1, doctor: 1 }, { unique: true });

module.exports = mongoose.model("DoctorRequest", doctorRequestSchema);
