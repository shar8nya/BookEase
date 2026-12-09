// Database Seeding Script
// Sets up initial Administrator account and upcoming demo events for BookEase

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const { connectDB } = require("./config/db");
const User = require("./models/User");
const Event = require("./models/Event");

const seedDatabase = async () => {
  try {
    console.log("Connecting to database for seeding...");
    await connectDB();

    // 1. Seed or verify Administrator account
    const adminEmail = "admin@bookease.com";
    let admin = await User.findOne({ email: adminEmail });

    if (!admin) {
      admin = await User.create({
        name: "BookEase Admin",
        email: adminEmail,
        password: "admin123", // Will be hashed by User pre-save hook
        role: "admin"
      });
      console.log(`✓ Admin account created successfully: ${adminEmail} (password: admin123)`);
    } else {
      console.log(`ℹ Admin account already exists: ${adminEmail}`);
    }

    // 2. Sample events across cities and venues
    const demoEvents = [
      {
        title: "Neon Horizons Live: Synthwave Tour",
        description: "An electrifying live concert experience with immersive lasers, analog synth soundscapes, and headline international artists.",
        category: "Music Concert",
        city: "Mumbai",
        venue: "Skyline Arena",
        layout: "concert",
        date: "2026-11-20",
        time: "19:30",
        duration: "3 Hours",
        language: "English",
        regularPrice: 2500,
        vipPrice: 5000,
        posterUrl: "/uploads/poster-concert.svg",
        backdropUrl: "/uploads/backdrop-concert.svg",
        posterClass: "poster-1",
        isPublished: true,
        createdBy: admin._id
      },
      {
        title: "Laugh Out Loud Comedy Gala",
        description: "An evening of sharp observational stand-up comedy and witty storytelling with the city's favorite headlining comedians.",
        category: "Comedy",
        city: "Delhi",
        venue: "Grand Theatre Delhi",
        layout: "theatre",
        date: "2026-11-28",
        time: "20:00",
        duration: "2 Hours",
        language: "Hindi & English",
        regularPrice: 900,
        vipPrice: 1800,
        posterUrl: "/uploads/poster-comedy.svg",
        backdropUrl: "/uploads/backdrop-comedy.svg",
        posterClass: "poster-3",
        isPublished: true,
        createdBy: admin._id
      },
      {
        title: "FutureTech Summit 2026",
        description: "Keynotes, technical panels, and interactive workshops exploring web architectures, distributed systems, and modern cloud design.",
        category: "Conference",
        city: "Pune",
        venue: "Tech Convention Centre",
        layout: "conference",
        date: "2026-12-05",
        time: "10:00",
        duration: "6 Hours",
        language: "English",
        regularPrice: 1200,
        vipPrice: 2400,
        posterUrl: "/uploads/poster-conference.svg",
        backdropUrl: "/uploads/backdrop-conference.svg",
        posterClass: "poster-4",
        isPublished: true,
        createdBy: admin._id
      },
      {
        title: "Echoes of Broadway: Musical Showcase",
        description: "A theatrical production bringing timeless show tunes, live orchestra arrangements, and dramatic choreography to the stage.",
        category: "Theatre",
        city: "Bengaluru",
        venue: "Royal Theatre",
        layout: "theatre",
        date: "2026-12-15",
        time: "18:30",
        duration: "2.5 Hours",
        language: "English",
        regularPrice: 1600,
        vipPrice: 3200,
        posterUrl: "/uploads/poster-theatre.svg",
        backdropUrl: "/uploads/backdrop-theatre.svg",
        posterClass: "poster-2",
        isPublished: true,
        createdBy: admin._id
      },
      {
        title: "Midnight Echoes: Indie Rock Fest",
        description: "A multi-band indie showcase featuring rising alternative rock groups, acoustic sets, and festival food stalls under the open sky.",
        category: "Music Concert",
        city: "Bengaluru",
        venue: "Indiranagar Live Arena",
        layout: "concert",
        date: "2026-12-22",
        time: "17:00",
        duration: "5 Hours",
        language: "English & Hindi",
        regularPrice: 1800,
        vipPrice: 3600,
        posterUrl: "/uploads/poster-indierock.svg",
        backdropUrl: "/uploads/backdrop-indierock.svg",
        posterClass: "poster-1",
        isPublished: true,
        createdBy: admin._id
      },
      {
        title: "Metropolis Premier League Finals",
        description: "The thrilling championship clash between top collegiate sports teams, with stadium seating, half-time shows, and live commentary.",
        category: "Sports",
        city: "Delhi",
        venue: "City Sports Arena",
        layout: "stadium",
        date: "2027-01-10",
        time: "16:00",
        duration: "4 Hours",
        language: "English",
        regularPrice: 750,
        vipPrice: 1500,
        posterUrl: "/uploads/poster-sports.svg",
        backdropUrl: "/uploads/backdrop-sports.svg",
        posterClass: "poster-4",
        isPublished: true,
        createdBy: admin._id
      },
      {
        title: "Campus Wave: Annual Arts & Music Festival",
        description: "The premier collegiate cultural festival featuring inter-college battle of the bands, street theatre, fusion art galleries, and open-mic arenas.",
        category: "College Events",
        city: "Pune",
        venue: "Phoenix Live Arena",
        layout: "concert",
        date: "2027-01-20",
        time: "16:30",
        duration: "5 Hours",
        language: "English & Hindi",
        regularPrice: 600,
        vipPrice: 1200,
        posterUrl: "/uploads/poster-college.svg",
        backdropUrl: "/uploads/backdrop-college.svg",
        posterClass: "poster-2",
        isPublished: true,
        createdBy: admin._id
      }
    ];

    // Seed events idempotently by title, updating posterUrl & backdropUrl
    let addedCount = 0;
    let updatedCount = 0;
    for (const evt of demoEvents) {
      const exists = await Event.findOne({ title: evt.title });
      if (!exists) {
        await Event.create(evt);
        addedCount++;
      } else {
        exists.posterUrl = evt.posterUrl;
        exists.backdropUrl = evt.backdropUrl;
        await exists.save();
        updatedCount++;
      }
    }

    // Ensure any stray event with missing poster has a valid category poster
    const strayEvents = await Event.find({ $or: [{ posterUrl: "" }, { posterUrl: null }] });
    for (const stray of strayEvents) {
      if (stray.category === "Music Concert") {
        stray.posterUrl = "/uploads/poster-concert.svg";
        stray.backdropUrl = "/uploads/backdrop-concert.svg";
      } else if (stray.category === "Comedy") {
        stray.posterUrl = "/uploads/poster-comedy.svg";
        stray.backdropUrl = "/uploads/backdrop-comedy.svg";
      } else if (stray.category === "Theatre") {
        stray.posterUrl = "/uploads/poster-theatre.svg";
        stray.backdropUrl = "/uploads/backdrop-theatre.svg";
      } else {
        stray.posterUrl = "/uploads/poster-conference.svg";
        stray.backdropUrl = "/uploads/backdrop-conference.svg";
      }
      await stray.save();
      updatedCount++;
    }

    const totalEvents = await Event.countDocuments();
    console.log(`✓ Database seeding completed. Added ${addedCount} new events, updated ${updatedCount} existing events. Total events in DB: ${totalEvents}`);
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedDatabase();
