const jwt = require("jsonwebtoken");
const User = require("../models/User");

// 1. Protect routes (Verifies JWT)
const protect = async (req, res, next) => {
  let token;

  // Check if authorization header exists and starts with Bearer
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Extract token from header ("Bearer <token>")
      token = req.headers.authorization.split(" ")[1];

      console.log("DEBUG - Received Token String:", token);

      // Verify token using secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user object to request (excluding password)
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "Not authorized, user not found" });
      }

      // Check if admin deactivated the user
      if (req.user.isActive === false) {
        return res.status(403).json({ message: "Account has been deactivated. Contact admin." });
      }

      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

// 2. Restrict to Admin only
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Admins only" });
  }
};

// 3. Restrict to Doctor only
const doctorOnly = (req, res, next) => {
  if (req.user && req.user.role === "doctor") {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Doctors only" });
  }
};

// 4. Restrict to Patient only 👈 (Added)
const patientOnly = (req, res, next) => {
  if (req.user && req.user.role === "patient") {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Patients only" });
  }
};

module.exports = { protect, adminOnly, doctorOnly, patientOnly };