const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

// Doctor adds a Patient
const registerPatient = async (req, res) => {
  try {
    const { name, email, phone,age,gender,bloodGroup,condition,bloodPressure,heartRate,temperature,medicalHistory} = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "Patient already exists" });

    const tempPassword = crypto.randomBytes(16).toString("hex");
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const patient = await User.create({
      name,
      email,
      age,
      gender,
      bloodGroup,
      condition,
      bloodPressure,
      heartRate,
      temperature,
      medicalHistory,
      password: hashedPassword,
      role: "patient",
      phone: phone || "",
      createdBy: req.user._id, // Links this patient to the logged-in doctor
    });

        // 3. Generate a secure token for setting up the actual password
        const resetToken = crypto.randomBytes(32).toString("hex");
        
        // Hash token and save to database with a 24-hour expiration
        patient.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
        patient.resetPasswordExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
        await patient.save();
    
        // 4. Create the frontend setup link
        const setupUrl = `${process.env.FRONTEND_URL}/set-password/${resetToken}?email=${email}`;
    
        // 5. Send the email
        const message = `
          <h2>Welcome to HealthTech, ${name}</h2>
          <p>Your doctor has created a patient account for you.</p>
          <p>Please click the link below to set your password and activate your portal access:</p>
          <a href="${setupUrl}" target="_blank" style="padding: 10px 15px; background: #4f46e5; color: white; text-decoration: none; border-radius: 5px;">Set Your Password</a>
          <p>This link is valid for 24 hours.</p>
        `;
    
        try {
          await sendEmail({
            email: patient.email,
            subject: "Action Required: Set Your Patient Portal Password",
            html: message,
          });
    
          res.status(201).json({ 
            message: "Patient created successfully and invitation email sent!", 
            patient
          });
        } catch (emailError) {
          console.error("Email send error:", emailError);
          patient.resetPasswordToken = undefined;
          patient.resetPasswordExpire = undefined;
          await patient.save();
    
          return res.status(500).json({ message: "Patient created, but failed to send email." });
        }
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    };
    

// Doctor views patients they added
const getDoctorPatients = async (req, res) => {
  try {
    console.log("Logged-in Doctor ID from Token:", req.user._id);
    const patients = await User.find({ role: "patient", createdBy: req.user._id }).select("-password");
    console.log("Found Patients:", patients);
    res.status(200).json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { registerPatient, getDoctorPatients };