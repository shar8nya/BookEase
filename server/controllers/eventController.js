// Event Controller
// Handles event CRUD, server-side past date rejection, venue layout assignment, and Multer poster uploads

const mongoose = require("mongoose");
const Event = require("../models/Event");
const { VENUES, LAYOUT_CONFIGS } = require("../config/venues");

// Helper: Check if a given date string (YYYY-MM-DD) and time string (HH:MM) is in the future
const isFutureDateTime = (dateStr, timeStr) => {
  if (!dateStr || !timeStr) return false;
  const eventDateTime = new Date(`${dateStr}T${timeStr}:00`);
  return !isNaN(eventDateTime.getTime()) && eventDateTime > new Date();
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Admin only)
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      city,
      venue,
      date,
      time,
      duration,
      language,
      regularPrice,
      vipPrice
    } = req.body;

    // 1. Validate required fields
    if (!title || !description || !category || !city || !venue || !date || !time || !regularPrice || !vipPrice) {
      return res.status(400).json({ message: "All required event fields must be provided." });
    }

    // 2. Validate City and Venue against predefined catalog
    if (!VENUES[city]) {
      return res.status(400).json({ message: `Invalid city selected: ${city}.` });
    }

    const matchedVenue = VENUES[city].find((v) => v.name === venue);
    if (!matchedVenue) {
      return res.status(400).json({ message: `Venue '${venue}' does not exist in ${city}.` });
    }

    const layout = matchedVenue.layout;

    // 3. Server-side strict date/time validation (reject past dates)
    if (!isFutureDateTime(date, time)) {
      return res.status(400).json({
        message: "Event date and time must be in the future. Past events cannot be published."
      });
    }

    // 4. Validate prices
    const numRegular = Number(regularPrice);
    const numVip = Number(vipPrice);

    if (numRegular <= 0 || numVip <= 0) {
      return res.status(400).json({ message: "Ticket prices must be positive numbers." });
    }

    if (numVip < numRegular) {
      return res.status(400).json({ message: "VIP price must be greater than or equal to Regular price." });
    }

    // 5. Handle poster upload from Multer
    let posterUrl = "";
    if (req.file) {
      posterUrl = `/uploads/${req.file.filename}`;
    }

    // Assign fallback gradient class for visual consistency
    const totalCount = await Event.countDocuments();
    const posterClass = "poster-" + ((totalCount % 4) + 1);

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category,
      city,
      venue,
      layout,
      date,
      time,
      duration: duration || "2 Hours",
      language: language || "English",
      regularPrice: numRegular,
      vipPrice: numVip,
      posterUrl,
      posterClass,
      isPublished: true,
      createdBy: req.user._id
    });

    res.status(201).json({
      message: "Event successfully created and published.",
      event
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to create event." });
  }
};

// @desc    Get all published upcoming events for customers
// @route   GET /api/events
// @access  Public
const getPublishedEvents = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: "Database unavailable: MongoDB is not connected. Please ensure MongoDB is running or configure MONGODB_URI in server/.env.",
        databaseConnected: false
      });
    }

    const { search, category, city } = req.query;

    let filter = { isPublished: true };

    if (category) {
      filter.category = category;
    }

    if (city) {
      filter.city = city;
    }

    if (search) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { venue: regex }, { city: regex }];
    }

    const events = await Event.find(filter).sort({ date: 1, time: 1 });

    // Filter out past events so customers only see upcoming events
    const now = new Date();
    const upcomingEvents = events.filter((e) => {
      const eventDateTime = new Date(`${e.date}T${e.time}:00`);
      return eventDateTime >= now;
    });

    res.status(200).json({ events: upcomingEvents });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to fetch events." });
  }
};

// @desc    Get single event by ID with layout configuration
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: "Database unavailable: MongoDB is not connected.",
        databaseConnected: false
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    const layoutConfig = LAYOUT_CONFIGS[event.layout] || LAYOUT_CONFIGS.concert;

    res.status(200).json({
      event,
      layoutConfig
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to retrieve event." });
  }
};

// @desc    Get all events for admin dashboard
// @route   GET /api/events/admin/all
// @access  Private (Admin only)
const getAdminEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.status(200).json({ events });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to fetch admin events." });
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private (Admin only)
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    const {
      title,
      description,
      category,
      city,
      venue,
      date,
      time,
      duration,
      language,
      regularPrice,
      vipPrice,
      isPublished
    } = req.body;

    // If date or time is modified, validate that it is in the future
    const newDate = date || event.date;
    const newTime = time || event.time;
    if ((date || time) && !isFutureDateTime(newDate, newTime)) {
      return res.status(400).json({
        message: "Event date and time must be in the future."
      });
    }

    if (city && venue) {
      const matchedVenue = VENUES[city]?.find((v) => v.name === venue);
      if (!matchedVenue) {
        return res.status(400).json({ message: `Venue '${venue}' does not exist in ${city}.` });
      }
      event.city = city;
      event.venue = venue;
      event.layout = matchedVenue.layout;
    }

    if (title) event.title = title.trim();
    if (description) event.description = description.trim();
    if (category) event.category = category;
    if (date) event.date = date;
    if (time) event.time = time;
    if (duration) event.duration = duration;
    if (language) event.language = language;
    if (regularPrice) event.regularPrice = Number(regularPrice);
    if (vipPrice) event.vipPrice = Number(vipPrice);
    if (isPublished !== undefined) event.isPublished = Boolean(isPublished);

    if (req.file) {
      event.posterUrl = `/uploads/${req.file.filename}`;
    }

    await event.save();

    res.status(200).json({ message: "Event successfully updated.", event });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to update event." });
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private (Admin only)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Event successfully deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to delete event." });
  }
};

// @desc    Toggle event publication status
// @route   PATCH /api/events/:id/publish
// @access  Private (Admin only)
const togglePublishEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    event.isPublished = !event.isPublished;
    await event.save();

    res.status(200).json({
      message: `Event is now ${event.isPublished ? "published" : "draft"}.`,
      event
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to toggle status." });
  }
};

module.exports = {
  createEvent,
  getPublishedEvents,
  getEventById,
  getAdminEvents,
  updateEvent,
  deleteEvent,
  togglePublishEvent,
  isFutureDateTime
};
