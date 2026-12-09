// Plan Routes
// REST API routes for collaborative gang planning and voting
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  createPlan,
  getMyPlans,
  getPlanByInvite,
  addEventToPlan,
  removeEventFromPlan,
  castVote,
  deletePlan
} = require("../controllers/planController");

// Public route: lookup plan by invite code
router.get("/code/:inviteCode", getPlanByInvite);

// Public route: cast or change vote for participant with voterId/voterName
router.post("/code/:inviteCode/vote", castVote);

// Protected routes (require user login)
router.post("/", protect, createPlan);
router.get("/my-plans", protect, getMyPlans);
router.post("/code/:inviteCode/events", protect, addEventToPlan);
router.delete("/code/:inviteCode/events/:eventId", protect, removeEventFromPlan);
router.delete("/code/:inviteCode", protect, deletePlan);

module.exports = router;
