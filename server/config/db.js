// Database Connection using Mongoose
// Connects to local MongoDB or MongoDB Atlas via MONGODB_URI environment variable

const mongoose = require("mongoose");

// Disable Mongoose command buffering so queries fail immediately with clear feedback
// instead of hanging for 10,000ms when MongoDB is disconnected
mongoose.set("bufferCommands", false);

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bookease";
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000 // Fast fail if server is not reachable
    });
    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`✗ MongoDB Connection Error: ${error.message}`);
    console.error("Tip: Ensure local MongoDB is running OR set MONGODB_URI in server/.env with your MongoDB Atlas connection string.");
    throw error;
  }
};

// Middleware: Fast-fail database check returning HTTP 503 if disconnected
const requireDB = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database unavailable: MongoDB is not connected. Please start your local MongoDB service or set MONGODB_URI in server/.env with your MongoDB Atlas connection string.",
      databaseConnected: false
    });
  }
  next();
};

module.exports = { connectDB, requireDB };
