const express = require("express");
const router = express.Router();
const {
  getPatientDoctors,
  requestDoctor,
  getMyDoctorRequests,
  addNewDoctor,
  updatePatientProfile,
} = require("../controllers/patientController");
const { protect } = require("../middleware/authMiddleware");


router.get("/doctors", protect, getPatientDoctors);
router.post("/doctors", protect, addNewDoctor);
router.post("/doctors/request", protect, requestDoctor);
router.get("/doctors/requests", protect, getMyDoctorRequests);
router.put("/profile", protect, updatePatientProfile);  
// Patient profile update route
router.route("/profile").put(protect, updatePatientProfile);

module.exports = router;