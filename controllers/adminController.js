
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

const createDoctor = async (req, res) => {
  try {
    const { name, email, specialty, phone } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    // 1. Generate a temporary random placeholder password for initial creation
    const tempPassword = crypto.randomBytes(16).toString("hex");
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // 2. Create the doctor account
    const doctor = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "doctor",
      specialty: specialty || "General Practice",
      phone: phone || "",
    });

    // 3. Generate a secure token for setting up the actual password
    const resetToken = crypto.randomBytes(32).toString("hex");
    
    // Hash token and save to database with a 24-hour expiration
    doctor.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    doctor.resetPasswordExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    await doctor.save();

    // 4. Create the frontend setup link
    const setupUrl = `${process.env.FRONTEND_URL}/set-password/${resetToken}?email=${email}`;

    // 5. Send the email
    const message = `
      <h2>Welcome to HealthTech, Dr. ${name}</h2>
      <p>Your admin has created a doctor account for you.</p>
      <p>Please click the link below to set your password and activate your portal access:</p>
      <a href="${setupUrl}" target="_blank" style="padding: 10px 15px; background: #4f46e5; color: white; text-decoration: none; border-radius: 5px;">Set Your Password</a>
      <p>This link is valid for 24 hours.</p>
    `;

    try {
      await sendEmail({
        email: doctor.email,
        subject: "Action Required: Set Your Doctor Portal Password",
        html: message,
      });

      res.status(201).json({ 
        message: "Doctor created successfully and invitation email sent!", 
        doctor 
      });
    } catch (emailError) {
      console.error("Email send error:", emailError);
      doctor.resetPasswordToken = undefined;
      doctor.resetPasswordExpire = undefined;
      await doctor.save();

      return res.status(500).json({ message: "Doctor created, but failed to send email." });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    
    const formattedUsers = users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      specialty: user.specialty,
      phone: user.phone,
      isActive: user.isActive !== false
    }));

    res.status(200).json(formattedUsers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Toggle user active status (suspend/activate)
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    user.isActive = user.isActive === false ? true : false;
    await user.save();

    res.status(200).json({ message: "User status updated successfully", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createDoctor, getAllUsers, toggleUserStatus };