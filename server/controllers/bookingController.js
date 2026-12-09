// Booking Controller
// Handles venue seat validation, server-side pricing recalculation,
// and database-enforced double-booking prevention with atomic conflict handling

const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const SeatReservation = require("../models/SeatReservation");
const Event = require("../models/Event");
const { LAYOUT_CONFIGS } = require("../config/venues");

// Helper: Parse and validate that a seatId exists within a venue layout configuration
const validateSeatForLayout = (seatId, layoutName) => {
  if (!seatId || typeof seatId !== "string") {
    return { valid: false, reason: "Invalid seat format" };
  }

  const cleanId = seatId.trim().toUpperCase();
  const row = cleanId.charAt(0);
  const col = parseInt(cleanId.slice(1), 10);

  const cfg = LAYOUT_CONFIGS[layoutName] || LAYOUT_CONFIGS.concert;
  const validLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".slice(0, cfg.rows).split("");

  if (!validLetters.includes(row)) {
    return { valid: false, reason: `Row '${row}' does not exist in ${layoutName} layout (valid: A-${validLetters[validLetters.length - 1]})` };
  }

  if (isNaN(col) || col < 1 || col > cfg.cols) {
    return { valid: false, reason: `Seat column '${cleanId.slice(1)}' out of bounds for ${layoutName} (1-${cfg.cols})` };
  }

  const isVip = cfg.vipRows.includes(row);
  return {
    valid: true,
    seatId: cleanId,
    row,
    col,
    tier: isVip ? "VIP" : "Regular"
  };
};

// Helper: Generate a unique, readable booking reference code (e.g. BE-A89K2P)
const generateBookingReference = () => {
  return "BE-" + Math.random().toString(36).substring(2, 8).toUpperCase();
};

// @desc    Create a new booking and reserve seats
// @route   POST /api/bookings
// @access  Private (Authenticated Customer)
const createBooking = async (req, res) => {
  let createdBookingId = null;

  try {
    const { eventId, seatIds } = req.body;

    // 1. Basic request validation
    if (!eventId) {
      return res.status(400).json({ message: "Event ID is required." });
    }

    if (!Array.isArray(seatIds) || seatIds.length === 0) {
      return res.status(400).json({ message: "Please select at least one seat." });
    }

    // 2. Reject duplicate seat IDs within the same request
    const uniqueSeatIds = [...new Set(seatIds.map((s) => String(s).trim().toUpperCase()))];
    if (uniqueSeatIds.length !== seatIds.length) {
      return res.status(400).json({ message: "Duplicate seats detected in booking request." });
    }

    // 3. Find event and verify it is upcoming
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    if (!event.isPublished) {
      return res.status(400).json({ message: "This event is currently not open for bookings." });
    }

    const eventDateTime = new Date(`${event.date}T${event.time}:00`);
    if (eventDateTime <= new Date()) {
      return res.status(400).json({ message: "Cannot book tickets for an event that has already started." });
    }

    // 4. Validate each seat against the event's actual venue layout and calculate trusted server-side prices
    const validatedSeats = [];
    let subtotal = 0;

    for (const seatId of uniqueSeatIds) {
      const validation = validateSeatForLayout(seatId, event.layout);
      if (!validation.valid) {
        return res.status(400).json({ message: `Seat '${seatId}' is invalid: ${validation.reason}` });
      }

      const price = validation.tier === "VIP" ? event.vipPrice : event.regularPrice;
      subtotal += price;

      validatedSeats.push({
        seatId: validation.seatId,
        row: validation.row,
        col: validation.col,
        tier: validation.tier,
        price
      });
    }

    // Calculate fees on the server (5% convenience fee)
    const convenienceFee = Math.round(subtotal * 0.05);
    const total = subtotal + convenienceFee;
    const bookingReference = generateBookingReference();

    // 5. Create Booking record
    const booking = new Booking({
      bookingReference,
      user: req.user._id,
      event: event._id,
      seats: validatedSeats,
      subtotal,
      convenienceFee,
      total,
      status: "CONFIRMED"
    });

    await booking.save();
    createdBookingId = booking._id;

    // 6. Atomically reserve each seat in SeatReservation collection
    // Compound unique index { event: 1, seatId: 1 } strictly prevents double-booking
    const reservationDocs = validatedSeats.map((s) => ({
      event: event._id,
      seatId: s.seatId,
      booking: booking._id,
      user: req.user._id
    }));

    // Insert all seat reservations
    await SeatReservation.insertMany(reservationDocs, { ordered: true });

    // Populate event details for immediate customer confirmation view
    await booking.populate("event");

    res.status(201).json({
      message: "Booking confirmed successfully.",
      booking
    });
  } catch (error) {
    // 7. Handle MongoDB Duplicate Key Error (11000) for concurrency conflicts
    if (error.code === 11000) {
      // Safe application-level rollback: clean up partially inserted reservations and booking
      if (createdBookingId) {
        await SeatReservation.deleteMany({ booking: createdBookingId });
        await Booking.findByIdAndDelete(createdBookingId);
      }

      return res.status(409).json({
        message: "One or more of your selected seats have just been booked by another customer. Please choose different seats.",
        conflict: true
      });
    }

    // Rollback for any other unexpected database error
    if (createdBookingId) {
      await SeatReservation.deleteMany({ booking: createdBookingId });
      await Booking.findByIdAndDelete(createdBookingId);
    }

    res.status(500).json({ message: error.message || "Failed to complete booking." });
  }
};

// @desc    Get booking history for authenticated customer only
// @route   GET /api/bookings/my-bookings
// @access  Private (Authenticated Customer)
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("event")
      .sort({ createdAt: -1 });

    res.status(200).json({ bookings });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to fetch bookings." });
  }
};

// @desc    Get single booking ticket detail
// @route   GET /api/bookings/:id
// @access  Private (Owner customer or Admin only)
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("event");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    // Ownership security check: customers can only view their own ticket
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: You cannot access another customer's booking." });
    }

    res.status(200).json({ booking });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to retrieve booking." });
  }
};

// @desc    Get all currently reserved seats for an event
// @route   GET /api/bookings/event/:eventId/seats
// @access  Public
const getBookedSeatsByEvent = async (req, res) => {
  try {
    const reservations = await SeatReservation.find({ event: req.params.eventId }).select("seatId");
    const bookedSeatIds = reservations.map((r) => r.seatId);

    res.status(200).json({
      eventId: req.params.eventId,
      bookedSeats: bookedSeatIds
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to fetch booked seats." });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  getBookedSeatsByEvent,
  validateSeatForLayout,
  generateBookingReference
};
