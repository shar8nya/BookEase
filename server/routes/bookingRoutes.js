// Booking Routes
// Customer booking creation, personal booking history, and public seat availability

const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  createBooking,
  getMyBookings,
  getBookingById,
  getBookedSeatsByEvent
} = require("../controllers/bookingController");

// Public route: fetch currently booked seats to render seat map
router.get("/event/:eventId/seats", getBookedSeatsByEvent);

// Protected customer routes
router.post("/", protect, createBooking);
router.get("/my-bookings", protect, getMyBookings);
router.get("/:id", protect, getBookingById);

module.exports = router;
