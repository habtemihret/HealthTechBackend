const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { createDoctor, getAllUsers, toggleUserStatus } = require("../controllers/adminController");

router.post("/doctors", protect, adminOnly, createDoctor);
router.get("/users", protect, adminOnly, getAllUsers);
router.put("/users/:id/status", protect, adminOnly, toggleUserStatus);

module.exports = router;