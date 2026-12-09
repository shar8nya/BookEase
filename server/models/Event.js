// Event Model
// Mongoose schema for events with pricing, venue details, and poster storage

const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Music Concert", "Comedy", "Conference", "Sports", "Theatre", "College Events"]
    },
    city: {
      type: String,
      required: [true, "City is required"]
    },
    venue: {
      type: String,
      required: [true, "Venue is required"]
    },
    layout: {
      type: String,
      required: [true, "Venue seating layout is required"],
      enum: ["concert", "theatre", "conference", "stadium"]
    },
    date: {
      type: String,
      required: [true, "Event date is required (YYYY-MM-DD)"]
    },
    time: {
      type: String,
      required: [true, "Event time is required (HH:MM)"]
    },
    duration: {
      type: String,
      default: "2 Hours"
    },
    language: {
      type: String,
      default: "English"
    },
    regularPrice: {
      type: Number,
      required: [true, "Regular seat price is required"],
      min: [1, "Regular price must be greater than zero"]
    },
    vipPrice: {
      type: Number,
      required: [true, "VIP seat price is required"],
      min: [1, "VIP price must be greater than zero"]
    },
    posterUrl: {
      type: String,
      default: ""
    },
    backdropUrl: {
      type: String,
      default: ""
    },
    posterClass: {
      type: String,
      default: "poster-1"
    },
    isPublished: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

// Virtual property: complete event scheduled Date object
eventSchema.virtual("eventDateTime").get(function () {
  return new Date(`${this.date}T${this.time}:00`);
});

module.exports = mongoose.model("Event", eventSchema);
