const mongoose = require("mongoose");
const TestReport = require("../models/TestReport");
const User = require("../models/User"); // <-- Add User model
const sendEmail = require("../utils/sendEmail"); // <-- Add email utility
const sendSMS = require("../utils/sendSMS"); // <-- Add SMS utility

exports.createTestReport = async (req, res) => {
  try {
    const { doctor, patient, date, time, testreporttype, notes } = req.body;

    // Multer attaches file info to req.file
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a document file" });
    }

    // Save the relative path (e.g., "uploads/1710000000-123456789.pdf") into MongoDB
    const documentPath = req.file.path.replace(/\\/g, "/"); // Normalize windows backslashes if needed

    const testReport = await TestReport.create({
      doctor,
      patient,
      date,
      time,
      testreporttype,
      document: documentPath,
      notes: notes || "",
    });

    // Fetch patient and doctor details
    const patientUser = await User.findById(patient);
    const doctorUser = await User.findById(doctor);

    if (patientUser) {
      // 1. Send Email Notification (Non-blocking or wrapped in try/catch)
      if (patientUser.email) {
        try {
          await sendEmail({
            email: patientUser.email,
            subject: `New Test Report: ${testreporttype}`,
            html: `
              <h3>Hello ${patientUser.name},</h3>
              <p>Dr. ${doctorUser?.name || "Your Doctor"} has uploaded a new <strong>${testreporttype}</strong> report.</p>
              <p>Log in to your DoKKo portal to view and download your document.</p>
            `,
          });
        } catch (emailErr) {
          console.error("Email notification failed:", emailErr.message);
        }
      }

      // 2. Send SMS Notification via Africa's Talking
      if (patientUser.phone) {
        try {
          await sendSMS({
            to: patientUser.phone, // Ensure phone number is in international format e.g. +251...
            message: `DoKKo: Dr. ${doctorUser?.name || "Your Doctor"} uploaded a new ${testreporttype} report. Check your portal.`,
          });
        } catch (smsErr) {
          console.error("SMS notification failed:", smsErr.message);
        }
      }
    }

    return res.status(201).json({
      message: "Test report created successfully",
      testReport,
    });
  } catch (error) {
    console.error("Error creating test report:", error);
    return res.status(500).json({
      message: "Error creating test report",
      error: error.message,
    });
  }
};

// GET SPECIFIC TEST REPORT
exports.getTestReportById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate report ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid test report ID",
      });
    }

    // Find test report
    const testReport = await TestReport.findById(id)
      .populate("doctor", "name email")
      .populate("patient", "name email");

    if (!testReport) {
      return res.status(404).json({
        message: "Test report not found",
      });
    }

    res.status(200).json({
      message: "Test report retrieved successfully",
      testReport,
    });

  } catch (error) {
    res.status(500).json({
      message: "Error retrieving test report",
      error: error.message,
    });
  }
};

// LIST ALL TEST REPORTS
exports.getTestReports = async (req, res) => {
  try {
    const testReports = await TestReport.find()
      .populate("doctor", "name email")
      .populate("patient", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Test reports retrieved successfully",
      count: testReports.length,
      testReports,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving test reports",
      error: error.message,
    });
  }
};


// UPDATE TEST REPORT
exports.updateTestReport = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid test report ID",
      });
    }

    const { doctor, patient, date, time, status, notes ,document} = req.body;

    // Validate doctor and patient IDs if provided
    if (
      (doctor && !mongoose.Types.ObjectId.isValid(doctor)) ||
      (patient && !mongoose.Types.ObjectId.isValid(patient))
    ) {
      return res.status(400).json({
        message: "Invalid doctor or patient ID",
      });
    }

    const updatedTestReport = await TestReport.findByIdAndUpdate(
      id,
      {
        doctor,
        patient,
        date,
        time,
        status,
        notes,
        document,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("doctor", "name email")
      .populate("patient", "name email");

    if (!updatedTestReport) {
      return res.status(404).json({
        message: "Test report not found",
      });
    }

    res.status(200).json({
      message: "Test report updated successfully",
      testReport: updatedTestReport,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating test report",
      error: error.message,
    });
  }
};


// DELETE TEST REPORT
exports.deleteTestReport = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid test report ID",
      });
    }

    const deletedTestReport = await TestReport.findByIdAndDelete(id);

    if (!deletedTestReport) {
      return res.status(404).json({
        message: "Test report not found",
      });
    }

    res.status(200).json({
      message: "Test report deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting test report",
      error: error.message,
    });
  }
};