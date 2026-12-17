const express = require("express");
const router = express.Router();
const { loginUser,setPassword,getMe} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/login", loginUser);
router.post("/set-password/:token", setPassword);
router.get("/me", protect, getMe);

module.exports = router;