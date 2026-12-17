require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User"); // Make sure this path points to your User model

const createFirstAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB...");

    // Check if an admin already exists
    const adminExists = await User.findOne({ role: "admin" });
    if (adminExists) {
      console.log("❌ An admin account already exists in the database!");
      process.exit();
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt); // You can change "admin123" to your preferred password

    // Create the admin user
    await User.create({
      name: "System Admin",
      email: "admin@healthtech.com", // You can change this to your email
      password: hashedPassword,
      role: "admin",
      isActive: true,
    });

    console.log("✅ First admin account created successfully!");
    console.log("-----------------------------------------");
    console.log("Email: admin@healthtech.com");
    console.log("Password: admin123");
    console.log("-----------------------------------------");
    
    process.exit();
  } catch (error) {
    console.error("❌ Error creating admin:", error);
    process.exit(1);
  }
};

createFirstAdmin();