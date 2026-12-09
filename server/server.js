// Express Application Server
// BookEase - Smart Event Booking Platform

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { connectDB, requireDB } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const venueRoutes = require("./routes/venueRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const planRoutes = require("./routes/planRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static poster uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Predefined venue catalog (operates independently of database)
app.use("/api/venues", venueRoutes);

// Health check endpoint reporting both server and database status
app.get("/api/health", (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: "ok",
    database: isDbConnected ? "connected" : "disconnected",
    message: isDbConnected
      ? "BookEase API is fully operational"
      : "BookEase API is running in offline mode (MongoDB not connected)"
  });
});

// Database-dependent routes protected with fast-fail requireDB middleware
app.use("/api/auth", requireDB, authRoutes);
app.use("/api/events", requireDB, eventRoutes);
app.use("/api/bookings", requireDB, bookingRoutes);
app.use("/api/plans", requireDB, planRoutes);

// Centralized error handling middleware
app.use((err, req, res, next) => {
  console.error("Server Error:", err.stack || err.message);
  res.status(err.status || 500).json({
    message: err.message || "An unexpected internal server error occurred"
  });
});

// Start server if executed directly
const PORT = process.env.PORT || 5000;
if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`BookEase server listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.warn("Starting Express server without initial MongoDB connection (offline mode)...");
      app.listen(PORT, () => {
        console.log(`BookEase server running on http://localhost:${PORT} (offline mode)`);
      });
    });
}

module.exports = app;
