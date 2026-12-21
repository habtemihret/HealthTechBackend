const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require("dns");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(cors());

// Force IPv4 or set custom DNS servers if experiencing SRV lookup timeouts
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Import routers
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const patientRoutes = require("./routes/patientRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const chatRoutes = require("./routes/chatRoutes");
const billingRoutes=require("./routes/billingRoutes");
const testReportRoutes = require("./routes/testreportRoutes");
const prescriptionRoutes=require("./routes/prescriptionRoutes");

// Mount routes with prefixes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/billing",billingRoutes);
app.use("/api/test-reports", testReportRoutes);
app.use("/api/prescriptions",prescriptionRoutes);
// Serve the uploads folder statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// Create HTTP Server wrapping your Express app
const server = http.createServer(app);

// Attach Socket.io to the HTTP server with CORS enabled
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Handle Socket.io Connection Events
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // User joins their personal room based on their MongoDB User ID
  socket.on("join_room", (userId) => {
    socket.join(userId);
    console.log(`User joined room: ${userId}`);
  });

  // Handle incoming chat messages
  socket.on("send_message", async (data) => {
    const { sender, receiver, message } = data;
    try {
      const Message = require("./models/Message");
      const newMessage = await Message.create({ sender, receiver, message });
      io.to(receiver).emit("receive_message", newMessage);
    } catch (error) {
      console.error("Error saving/sending real-time message:", error);
    }
  });

  // --- Video Call Signaling Events (Nested correctly inside connection scope) ---
  socket.on("call_user", (data) => {
    io.to(data.userToCall).emit("call_incoming", {
      signal: data.signalData,
      from: data.from,
      name: data.name,
    });
  });

  socket.on("answer_call", (data) => {
    io.to(data.to).emit("call_accepted", data.signal);
  });

  socket.on("end_call", (data) => {
    io.to(data.to).emit("call_ended");
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Connect to MongoDB & Start Server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, {
  family: 4
})
  .then(() => {
    console.log("Connected to MongoDB successfully");
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Database connection error:", err);
  });