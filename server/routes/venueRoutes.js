// Venue & Seating Layout Routes
// Provides predefined catalog of cities, venues, and layout configurations

const express = require("express");
const router = express.Router();
const { VENUES, LAYOUT_CONFIGS } = require("../config/venues");

// @desc    Get all predefined cities, venues, and layout configurations
// @route   GET /api/venues
// @access  Public
router.get("/", (req, res) => {
  res.status(200).json({
    cities: Object.keys(VENUES),
    venues: VENUES,
    layouts: LAYOUT_CONFIGS
  });
});

// @desc    Get venues for a specific city
// @route   GET /api/venues/:city
// @access  Public
router.get("/:city", (req, res) => {
  const venues = VENUES[req.params.city];
  if (!venues) {
    return res.status(404).json({ message: `No venues found for city: ${req.params.city}` });
  }
  res.status(200).json({ city: req.params.city, venues });
});

module.exports = router;
