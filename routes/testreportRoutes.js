const express = require("express");
const upload = require("../middleware/multer"); // Import multer config
const router = express.Router();

const {
  createTestReport,
  getTestReports,
  getTestReportById,
  updateTestReport,
  deleteTestReport,
} = require("../controllers/testReportController");

// Create test report
router.post("/",upload.single("document"), createTestReport);

// Get a specific test report
router.get("/:id", getTestReportById);

// Get all test reports
router.get("/", getTestReports);

// Update test report
router.put("/:id", updateTestReport);

// Delete test report
router.delete("/:id", deleteTestReport);

module.exports = router;