const Appointment = require("../models/appointment");
const User = require("../models/user");
const sendEmail = require("../utils/sendEmail");
const sendSMS = require("../utils/sendSMS");

// @desc    Create a new appointment (Doctor only)
// @route   POST /api/appointments
const createAppointment = async (req, res) => {
  try {
    const { patientId, date, time, notes } = req.body;
    const doctorId = req.user._id; // Logged-in doctor's ID

    // 1. Verify that the patient exists and has role 'patient'
    const patient = await User.findById(patientId);
    
    if (!patient || patient.role !== "patient") {
      return res.status(404).json({ message: "Patient not found or invalid user role" });
    }

    // 2. Create the appointment
    const appointment = new Appointment({
      doctor: doctorId,
      patient: patientId,
      date,
      time,
      notes,
    });

    const savedAppointment = await appointment.save();

    // 3. Populate doctor and patient details to return a rich response
    await savedAppointment.populate("doctor", "name email specialty");
    await savedAppointment.populate("patient", "name email phone age gender");

    // 4. Trigger Email & SMS Notifications to the Patient
    const patientUser = savedAppointment.patient;
    const doctorUser = savedAppointment.doctor;

    if (patientUser) {
      // Send Email Notification
      if (patientUser.email) {
        try {
          await sendEmail({
            email: patientUser.email,
            subject: `New Appointment Scheduled: ${new Date(date).toLocaleDateString()}`,
            html: `
              <h3>Hello ${patientUser.name},</h3>
              <p>Dr. ${doctorUser?.name || "Your Doctor"} (${doctorUser?.specialty || "General Practice"}) has scheduled an appointment with you.</p>
              <p><strong>Date:</strong> ${new Date(date).toLocaleDateString()} at ${time}</p>
              ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ""}
              <p>Log in to your DoKKo portal to view and attend your appointment on time.</p>
            `,
          });
        } catch (emailErr) {
          console.error("Appointment email notification failed:", emailErr.message);
        }
      }

      // Send SMS Notification via Africa's Talking
      if (patientUser.phone) {
        try {
          await sendSMS({
            to: patientUser.phone, // Ensure phone number is in international format e.g., +251...
            message: `DoKKo: Dr. ${doctorUser?.name || "Your Doctor"} scheduled an appointment for ${new Date(date).toLocaleDateString()} at ${time}. Check your portal.`,
          });
        } catch (smsErr) {
          console.error("Appointment SMS notification failed:", smsErr.message);
        }
      }
    }

    res.status(201).json({
      message: "Appointment created successfully and notifications sent",
      appointment: savedAppointment,
    });
  } catch (error) {
    console.error("SERVER APPOINTMENT ERROR:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get appointments based on role (Doctor or Patient)
const getAppointments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "doctor") {
      query.doctor = req.user._id;
    } else if (req.user.role === "patient") {
      query.patient = req.user._id;
    } else {
      return res.status(403).json({ message: "Access denied" });
    }

    const appointments = await Appointment.find(query)
      .populate("doctor", "name email specialty")
      .populate("patient", "name email phone age gender")
      .sort({ date: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update appointment status / reschedule request
const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    if (status) appointment.status = status;
    if (notes !== undefined) appointment.notes = notes;

    await appointment.save();
    res.status(200).json({ message: "Appointment updated successfully", appointment });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  updateAppointment,
};