// Seat Reservation Model
// Guarantees database-level concurrency protection against double-booking using a compound unique index

const mongoose = require("mongoose");

const seatReservationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event reference is required"]
    },
    seatId: {
      type: String,
      required: [true, "Seat ID is required (e.g. A1, B4)"],
      trim: true,
      uppercase: true
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking reference is required"]
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer reference is required"]
    },
    reservedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Compound Unique Index: prevents simultaneous duplicate bookings of the same seat for the same event
seatReservationSchema.index({ event: 1, seatId: 1 }, { unique: true });

module.exports = mongoose.model("SeatReservation", seatReservationSchema);
