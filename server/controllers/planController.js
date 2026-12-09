// Plan Controller
// Business logic for Gang Collaborative Event Shortlist, voting, and link sharing
const Plan = require("../models/Plan");
const Event = require("../models/Event");

// POST /api/plans - Create a new gang plan
const createPlan = async (req, res) => {
  try {
    const { title, description, eventIds } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Plan title is required." });
    }

    // Filter valid event IDs if provided
    let validEvents = [];
    if (Array.isArray(eventIds) && eventIds.length > 0) {
      const foundEvents = await Event.find({ _id: { $in: eventIds } }).select("_id");
      validEvents = foundEvents.map((e) => e._id);
    }

    const plan = new Plan({
      title: title.trim(),
      description: (description || "").trim(),
      createdBy: req.user._id,
      creatorName: req.user.name || "Gang Leader",
      events: validEvents,
      votes: []
    });

    await plan.save();
    const populatedPlan = await Plan.findById(plan._id).populate("events");

    return res.status(201).json({
      success: true,
      message: "Gang plan created successfully!",
      plan: populatedPlan,
      inviteCode: plan.inviteCode,
      summary: plan.getTallySummary()
    });
  } catch (err) {
    console.error("Error creating plan:", err);
    return res.status(500).json({ message: "Failed to create gang plan.", error: err.message });
  }
};

// GET /api/plans/my-plans - List user's created plans
const getMyPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ createdBy: req.user._id })
      .populate("events")
      .sort({ createdAt: -1 });

    const formatted = plans.map((p) => ({
      _id: p._id,
      title: p.title,
      description: p.description,
      inviteCode: p.inviteCode,
      creatorName: p.creatorName,
      createdAt: p.createdAt,
      eventCount: p.events.length,
      events: p.events,
      summary: p.getTallySummary()
    }));

    return res.status(200).json({ success: true, plans: formatted });
  } catch (err) {
    console.error("Error fetching my plans:", err);
    return res.status(500).json({ message: "Failed to fetch gang plans." });
  }
};

// GET /api/plans/:inviteCode - Public lookup by invite code
const getPlanByInvite = async (req, res) => {
  try {
    const inviteCode = (req.params.inviteCode || "").toUpperCase().trim();
    if (!inviteCode) {
      return res.status(400).json({ message: "Invite code is required." });
    }

    const plan = await Plan.findOne({ inviteCode }).populate("events");
    if (!plan) {
      return res.status(404).json({ message: "Plan not found with this invite code. Check the link or create a new plan." });
    }

    const summary = plan.getTallySummary();

    return res.status(200).json({
      success: true,
      plan: {
        _id: plan._id,
        title: plan.title,
        description: plan.description,
        inviteCode: plan.inviteCode,
        createdBy: plan.createdBy,
        creatorName: plan.creatorName,
        createdAt: plan.createdAt,
        events: plan.events,
        votes: plan.votes
      },
      summary
    });
  } catch (err) {
    console.error("Error fetching plan by invite:", err);
    return res.status(500).json({ message: "Failed to fetch plan." });
  }
};

// POST /api/plans/:inviteCode/events - Add an event to shortlist (Creator only)
const addEventToPlan = async (req, res) => {
  try {
    const inviteCode = (req.params.inviteCode || "").toUpperCase().trim();
    const { eventId } = req.body;

    if (!eventId) {
      return res.status(400).json({ message: "Event ID is required." });
    }

    const plan = await Plan.findOne({ inviteCode });
    if (!plan) {
      return res.status(404).json({ message: "Plan not found." });
    }

    if (plan.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the creator of this gang plan can add events." });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found in catalog." });
    }

    const exists = plan.events.some((e) => e.toString() === eventId);
    if (!exists) {
      plan.events.push(eventId);
      await plan.save();
    }

    const updated = await Plan.findById(plan._id).populate("events");
    return res.status(200).json({
      success: true,
      message: "Event added to shortlist!",
      plan: updated,
      summary: updated.getTallySummary()
    });
  } catch (err) {
    console.error("Error adding event to plan:", err);
    return res.status(500).json({ message: "Failed to add event to plan." });
  }
};

// DELETE /api/plans/:inviteCode/events/:eventId - Remove an event from shortlist (Creator only)
const removeEventFromPlan = async (req, res) => {
  try {
    const inviteCode = (req.params.inviteCode || "").toUpperCase().trim();
    const { eventId } = req.params;

    const plan = await Plan.findOne({ inviteCode });
    if (!plan) {
      return res.status(404).json({ message: "Plan not found." });
    }

    if (plan.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the creator of this gang plan can remove events." });
    }

    plan.events = plan.events.filter((e) => e.toString() !== eventId);
    // Remove votes associated with this event
    plan.votes = plan.votes.filter((v) => v.eventId.toString() !== eventId);
    await plan.save();

    const updated = await Plan.findById(plan._id).populate("events");
    return res.status(200).json({
      success: true,
      message: "Event removed from shortlist.",
      plan: updated,
      summary: updated.getTallySummary()
    });
  } catch (err) {
    console.error("Error removing event from plan:", err);
    return res.status(500).json({ message: "Failed to remove event." });
  }
};

// POST /api/plans/:inviteCode/vote - Cast or change vote for an event
const castVote = async (req, res) => {
  try {
    const inviteCode = (req.params.inviteCode || "").toUpperCase().trim();
    const { voterId, voterName, eventId } = req.body;

    if (!voterId || !voterId.trim()) {
      return res.status(400).json({ message: "Voter ID is required." });
    }
    if (!voterName || !voterName.trim()) {
      return res.status(400).json({ message: "Please enter your name to vote." });
    }
    if (!eventId) {
      return res.status(400).json({ message: "Event ID is required." });
    }

    const plan = await Plan.findOne({ inviteCode });
    if (!plan) {
      return res.status(404).json({ message: "Plan not found." });
    }

    // Verify event is in this plan
    const isEventInPlan = plan.events.some((e) => e.toString() === eventId);
    if (!isEventInPlan) {
      return res.status(400).json({ message: "The selected event is not part of this plan shortlist." });
    }

    // Check if voter already has a vote
    const existingIndex = plan.votes.findIndex((v) => v.voterId === voterId.trim());

    if (existingIndex > -1) {
      // Update existing vote
      plan.votes[existingIndex].eventId = eventId;
      plan.votes[existingIndex].voterName = voterName.trim();
      plan.votes[existingIndex].votedAt = new Date();
    } else {
      // Add new vote
      plan.votes.push({
        voterId: voterId.trim(),
        voterName: voterName.trim(),
        eventId: eventId,
        votedAt: new Date()
      });
    }

    await plan.save();
    const updated = await Plan.findById(plan._id).populate("events");
    const summary = updated.getTallySummary();

    return res.status(200).json({
      success: true,
      message: `Vote recorded for ${voterName}!`,
      plan: updated,
      summary
    });
  } catch (err) {
    console.error("Error voting on plan:", err);
    return res.status(500).json({ message: "Failed to record vote." });
  }
};

// DELETE /api/plans/:inviteCode - Delete an entire plan (Creator only)
const deletePlan = async (req, res) => {
  try {
    const inviteCode = (req.params.inviteCode || "").toUpperCase().trim();
    const plan = await Plan.findOne({ inviteCode });
    if (!plan) {
      return res.status(404).json({ message: "Plan not found." });
    }

    if (plan.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the creator can delete this plan." });
    }

    await Plan.deleteOne({ _id: plan._id });
    return res.status(200).json({ success: true, message: "Gang plan deleted successfully." });
  } catch (err) {
    console.error("Error deleting plan:", err);
    return res.status(500).json({ message: "Failed to delete plan." });
  }
};

module.exports = {
  createPlan,
  getMyPlans,
  getPlanByInvite,
  addEventToPlan,
  removeEventFromPlan,
  castVote,
  deletePlan
};
