// Event Routes
// Mounts public endpoints for customer discovery and protected endpoints for admin management

const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { protect, adminOnly } = require("../middleware/auth");
const {
  createEvent,
  getPublishedEvents,
  getEventById,
  getAdminEvents,
  updateEvent,
  deleteEvent,
  togglePublishEvent
} = require("../controllers/eventController");

// Public routes for attendees
router.get("/", getPublishedEvents);
router.get("/:id", getEventById);

// Admin-only protected routes
router.get("/admin/all", protect, adminOnly, getAdminEvents);
router.post("/", protect, adminOnly, upload.single("poster"), createEvent);
router.put("/:id", protect, adminOnly, upload.single("poster"), updateEvent);
router.delete("/:id", protect, adminOnly, deleteEvent);
router.patch("/:id/publish", protect, adminOnly, togglePublishEvent);

module.exports = router;
