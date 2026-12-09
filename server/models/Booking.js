// Booking Model
// Stores confirmed booking records with customer, event, seats breakdown, and calculated totals

const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: [true, "Unique booking reference is required"],
      unique: true,
      trim: true,
      uppercase: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer reference is required"]
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event reference is required"]
    },
    seats: [
      {
        seatId: { type: String, required: true },
        row: { type: String, required: true },
        col: { type: Number, required: true },
        tier: { type: String, enum: ["Regular", "VIP"], required: true },
        price: { type: Number, required: true }
      }
    ],
    subtotal: {
      type: Number,
      required: [true, "Subtotal is required"],
      min: [0, "Subtotal must be non-negative"]
    },
    convenienceFee: {
      type: Number,
      required: [true, "Convenience fee is required"],
      min: [0, "Convenience fee must be non-negative"]
    },
    total: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total must be non-negative"]
    },
    status: {
      type: String,
      enum: ["CONFIRMED", "CANCELLED"],
      default: "CONFIRMED"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Booking", bookingSchema);
