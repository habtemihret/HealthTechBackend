const mongoose = require("mongoose");

const TestReportSchema = new mongoose.Schema(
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

    time: {
      type: String,
      required: true,
    },

    testreporttype: {
      type: String,
      enum: [
        "Blood Test",
        "Urine Test",
        "Imaging and Radiology Test",
        "Electrical and Functional Test",
        "Microbiological and Pathological Tests",
      ],
      default: "Blood Test",
    },

    document: {
      type: String, // Stores the file path, filename, or secure URL (e.g., from Multer / S3)
      required: true,
    },
    
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.TestReport || mongoose.model("TestReport", TestReportSchema);