const router = require("express").Router();
const { protect, doctorOnly } = require("../middleware/authMiddleware"); // Create a doctorOnly middleware similar to adminOnly
const { registerPatient, getDoctorPatients } = require("../controllers/doctorController");

router.post("/registerpatient", protect, doctorOnly, registerPatient);
router.get("/patients", protect, doctorOnly, getDoctorPatients);

module.exports = router;