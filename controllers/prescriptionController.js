const mongoose = require("mongoose");
const Prescription = require("../models/Prescription");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const sendSMS = require("../utils/sendSMS");

exports.createPrescription = async (req, res) => {
  try {
    const { 
      doctor, 
      patient, 
      date, 
      nameofmedicine, 
      medicinetype, 
      dosage, 
      durationofweek, 
      repeat, 
      timeoftheday, 
      timetobetaken, 
      notes 
    } = req.body;

    // Check required fields
    if (!doctor || !patient || !date || !nameofmedicine || !medicinetype || !dosage || !durationofweek || !repeat || !timeoftheday || !timetobetaken) {
      return res.status(400).json({
        message: "All required fields must be filled",
      });
    }

    // Validate ObjectIds
    if (
      !mongoose.Types.ObjectId.isValid(doctor) ||
      !mongoose.Types.ObjectId.isValid(patient)
    ) {
      return res.status(400).json({
        message: "Invalid doctor or patient ID",
      });
    }

    // Create prescription instance
    const prescription = await Prescription.create({
      doctor,
      patient,
      date,
      nameofmedicine, 
      medicinetype,
      dosage,
      durationofweek,
      repeat,
      timeoftheday,
      timetobetaken,    
      notes: notes || "", 
    });

    const patientUser = await User.findById(patient);
    const doctorUser = await User.findById(doctor);

    if (patientUser) {
      // 1. Send Email Notification
      if (patientUser.email) {
        try {
          await sendEmail({
            email: patientUser.email,
            subject: `New Prescription: ${nameofmedicine}`,
            html: `
              <h3>Hello ${patientUser.name},</h3>
              <p>Dr. ${doctorUser?.name || "Your Doctor"} has prescribed you a new medication: <strong>${nameofmedicine}</strong> (${dosage}).</p>
              <p>Log in to your DoKKo portal to review your schedule and instructions.</p>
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
            to: patientUser.phone,
            message: `DoKKo: Dr. ${doctorUser?.name || "Your Doctor"} prescribed ${nameofmedicine} (${dosage}). Check your portal for details.`,
          });
        } catch (smsErr) {
          console.error("SMS notification failed:", smsErr.message);
        }
      }
    }

    return res.status(201).json({
      message: "Prescription created and notifications sent successfully",
      prescription,
    });
  } catch (error) {
    console.error("SERVER PRESCRIPTION ERROR:", error);
    return res.status(500).json({
      message: "Error creating prescription",
      error: error.message,
    });
  }
};

// GET SPECIFIC PRESCRIPTION BY ID
exports.getPrescriptionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid prescription ID",
      });
    }

    const prescription = await Prescription.findById(id)
      .populate("doctor", "name email")
      .populate("patient", "name email");

    if (!prescription) {
      return res.status(404).json({
        message: "Prescription not found",
      });
    }

    return res.status(200).json({
      message: "Prescription retrieved successfully",
      prescription,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Error retrieving prescription",
      error: error.message,
    });
  }
};

// LIST ALL PRESCRIPTIONS
exports.getPrescription = async (req, res) => {
  try {
    const prescriptions = await Prescription.find()
      .populate("doctor", "name email")
      .populate("patient", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Prescriptions retrieved successfully",
      count: prescriptions.length,
      prescriptions,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error retrieving prescriptions",
      error: error.message,
    });
  }
};

// UPDATE PRESCRIPTION
exports.updatePrescription = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid prescription ID",
      });
    }

    const { 
      doctor, 
      patient, 
      date, 
      nameofmedicine, 
      medicinetype, 
      dosage, 
      durationofweek, 
      repeat, 
      timeoftheday, 
      timetobetaken, 
      notes  
    } = req.body;

    if (
      (doctor && !mongoose.Types.ObjectId.isValid(doctor)) ||
      (patient && !mongoose.Types.ObjectId.isValid(patient))
    ) {
      return res.status(400).json({
        message: "Invalid doctor or patient ID",
      });
    }

    const updatedPrescription = await Prescription.findByIdAndUpdate(
      id,
      {
        doctor, 
        patient, 
        date,
        nameofmedicine, 
        medicinetype,
        dosage,
        durationofweek,
        repeat,
        timeoftheday,
        timetobetaken, 
        notes
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("doctor", "name email")
      .populate("patient", "name email");

    if (!updatedPrescription) {
      return res.status(404).json({
        message: "Prescription not found",
      });
    }

    return res.status(200).json({
      message: "Prescription updated successfully",
      prescription: updatedPrescription,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating prescription",
      error: error.message,
    });
  }
};

// DELETE PRESCRIPTION
exports.deletePrescription = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid prescription ID",
      });
    }

    const deletedPrescription = await Prescription.findByIdAndDelete(id);

    if (!deletedPrescription) {
      return res.status(404).json({
        message: "Prescription not found",
      });
    }

    return res.status(200).json({
      message: "Prescription deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error deleting prescription",
      error: error.message,
    });
  }
};