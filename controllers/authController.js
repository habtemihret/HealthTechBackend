const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// Generate JWT Helper
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "fallback_secret", {
    expiresIn: "30d",
  });
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    // Check if user exists and password matches
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const setPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { email, password } = req.body;

    // 1. Hash the incoming URL token to compare with the stored database hash
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // 2. Find doctor by matching token, email, and checking expiration
    const doctor = await User.findOne({
      email,
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!doctor) {
      return res.status(400).json({ message: "Invalid or expired setup token" });
    }

    // 3. Hash the new password provided by the doctor
    const salt = await bcrypt.genSalt(10);
    doctor.password = await bcrypt.hash(password, salt);

    // 4. Clear the token fields and ensure account is active
    doctor.resetPasswordToken = undefined;
    doctor.resetPasswordExpire = undefined;
    doctor.isActive = true;
    await doctor.save();

    // 5. Generate a JWT so the doctor is automatically logged in
    const jwtToken = jwt.sign(
      { id: doctor._id, role: doctor.role },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "30d" }
    );

    res.status(200).json({
      message: "Password updated successfully",
      token: jwtToken,
      user: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        role: doctor.role,
        specialty: doctor.specialty,
      },
    });
  } catch (error) {
    console.error("Error setting password:", error);
    res.status(500).json({ message: "Server error setting password" });
  }
};

const getMe = async (req, res) => {
  try {
    // req.user is attached by your protect middleware
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
module.exports = { loginUser ,setPassword,getMe};