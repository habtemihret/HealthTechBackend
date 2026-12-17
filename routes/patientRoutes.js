const express = require("express");
const router = express.Router();
const {
  getPatientDoctors,
  addNewDoctor,
  updatePatientProfile,
} = require("../controllers/patientController");
const { protect } = require("../middleware/authMiddleware");

// Doctors management routes for patients
router
  .route("/doctors")
  .get(protect, getPatientDoctors)
  .post(protect, addNewDoctor);

// Patient profile update route
router.route("/profile").put(protect, updatePatientProfile);

module.exports = router;