require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User"); // Adjust path to your User model if needed

const fetchAndPrintUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB Atlas...\n");

    const users = await User.find({});
    console.log("--- Registered Users in Database ---");
    console.log(JSON.stringify(users, null, 2));

    process.exit(0);
  } catch (error) {
    console.error("Error fetching users:", error);
    process.exit(1);
  }
};

fetchAndPrintUsers();