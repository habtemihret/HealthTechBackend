const mongoose = require("mongoose");

const PrescriptionSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },
    
    nameofmedicine: {
      type: String,
      required: true,
    },

    medicinetype: {
      type: String,
      enum: [
        "Tablet",
        "Capsule",
        "Syrup",
        "Oral Liquid",
        "Injection",
        "Drops"
      ],
      default: "Tablet",
    },

    dosage: {
          type: String,
          required: true,
    },
    durationofweek: {
         type: String,
         required: true,
    },

    repeat: {
      type: String,
      enum: [
        "Everyday",
        "Alternate days", // Aligned with frontend options
        "Specific days",
      ],
      default: "Everyday",
    },

    timeoftheday: {
      type: String,
      enum: [
        "Morning",
        "Noon",
        "Evening",
        "Night",
        "All"
      ],
      default: "Morning",
    },
    
    timetobetaken: {
      type: String,
      enum: [
        "After Food",
        "Before Food",
      ],
      default: "After Food",
    },

    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.models.Prescription || mongoose.model("Prescription", PrescriptionSchema);