const express = require("express");
const router = express.Router();

const {
  createPrescription,
  getPrescription,
  getPrescriptionById,
  updatePrescription,
  deletePrescription,
} = require("../controllers/prescriptionController");

// Collection Routes
router.post("/", createPrescription);
router.get("/", getPrescription);

// Parameterized Routes
router.get("/:id", getPrescriptionById);
router.put("/:id", updatePrescription);
router.delete("/:id", deletePrescription);

module.exports = router;