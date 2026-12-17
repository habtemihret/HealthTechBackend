const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    resetPasswordToken: { type: String },
    resetPasswordExpire: { type: Date },
    role: {
      type: String,
      enum: ["admin", "doctor", "patient"],
      required: true,
    },
    specialty: { type: String, default: "General Practice" }, // For doctors
    phone: { type: String, default: "" }, // For doctors/patients

    // Clinical Patient Vitals & Information
    age: { type: Number },
    gender: { type: String },
    bloodGroup: { type: String },
    condition: { type: String },
    bloodPressure: { type: String, default: "" }, // e.g. "120/80 mmHg"
    heartRate: { type: Number }, // e.g. 72 bpm
    temperature: { type: Number }, // e.g. 98.6 °F or 37 °C
    medicalHistory: { type: String, default: "" }, // e.g. "Hypertension, Asthma"

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);