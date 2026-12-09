// Plan Model
// Mongoose schema for collaborative gang event planning and voting
const mongoose = require("mongoose");
const crypto = require("crypto");

const voteSchema = new mongoose.Schema({
  voterId: {
    type: String,
    required: [true, "Voter ID is required"],
    trim: true
  },
  voterName: {
    type: String,
    required: [true, "Voter name is required"],
    trim: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: [true, "Voted event ID is required"]
  },
  votedAt: {
    type: Date,
    default: Date.now
  }
});

const planSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Plan title is required"],
      trim: true,
      maxlength: [120, "Plan title cannot exceed 120 characters"]
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters"]
    },
    inviteCode: {
      type: String,
      unique: true,
      index: true,
      uppercase: true,
      trim: true,
      default: () => crypto.randomBytes(4).toString("hex").toUpperCase()
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Creator reference is required"]
    },
    creatorName: {
      type: String,
      default: "Gang Leader"
    },
    events: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event"
      }
    ],
    votes: [voteSchema]
  },
  {
    timestamps: true
  }
);

// Helper method to compute vote tallies and leader
planSchema.methods.getTallySummary = function () {
  const tally = {};
  const voterMap = {};

  // Initialize tally for all events in plan
  this.events.forEach((ev) => {
    const id = ev._id ? ev._id.toString() : ev.toString();
    tally[id] = {
      count: 0,
      voters: []
    };
  });

  // Tally each vote
  this.votes.forEach((vote) => {
    const evId = vote.eventId.toString();
    if (tally[evId]) {
      tally[evId].count += 1;
      tally[evId].voters.push({
        id: vote.voterId,
        name: vote.voterName,
        votedAt: vote.votedAt
      });
    }
    voterMap[vote.voterId] = {
      name: vote.voterName,
      eventId: evId
    };
  });

  let leaderId = null;
  let maxVotes = 0;

  Object.keys(tally).forEach((id) => {
    if (tally[id].count > maxVotes) {
      maxVotes = tally[id].count;
      leaderId = id;
    }
  });

  return {
    tally,
    voterMap,
    leaderId: maxVotes > 0 ? leaderId : null,
    totalVotes: this.votes.length
  };
};

module.exports = mongoose.model("Plan", planSchema);
