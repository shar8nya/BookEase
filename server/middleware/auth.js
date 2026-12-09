// Authentication & Role-Based Authorization Middleware
// Verifies JSON Web Tokens and ensures server-enforced role access

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes: user must supply a valid JWT in Authorization header
const protect = async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized. No token provided." });
  }

  try {
    const secret = process.env.JWT_SECRET || "bookease_dev_jwt_secret";
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized. Invalid or expired token." });
  }
};

// Admin-only guard: checks role directly from database-validated user
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Forbidden: Admin privileges required." });
  }
};

module.exports = { protect, adminOnly };
