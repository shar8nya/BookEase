// Predefined Venues & Seating Layouts
// Simple, syllabus-aligned configuration matching BookEase project requirements

const VENUES = {
  Mumbai: [
    { name: "Skyline Arena", layout: "concert" },
    { name: "Grand Theatre Mumbai", layout: "theatre" },
    { name: "Harbour Convention Centre", layout: "conference" }
  ],
  Delhi: [
    { name: "Capital Convention Hall", layout: "conference" },
    { name: "Grand Theatre Delhi", layout: "theatre" },
    { name: "City Sports Arena", layout: "stadium" }
  ],
  Pune: [
    { name: "Tech Convention Centre", layout: "conference" },
    { name: "Phoenix Live Arena", layout: "concert" },
    { name: "Pune Grand Theatre", layout: "theatre" }
  ],
  Bengaluru: [
    { name: "Indiranagar Live Arena", layout: "concert" },
    { name: "Bangalore Convention Hall", layout: "conference" },
    { name: "Royal Theatre", layout: "theatre" }
  ]
};

const LAYOUT_CONFIGS = {
  concert: {
    layoutType: "concert",
    rows: 8,
    cols: 12,
    vipRows: ["A", "B"],
    stageTitle: "MAIN CONCERT STAGE & AUDIO RIG",
    stageSubtitle: "Golden Circle VIP Pit at Front · Center Walkway Aisle",
    aisles: [6],
    sections: [
      { name: "Left Arena", startCol: 1, endCol: 6 },
      { name: "Right Arena", startCol: 7, endCol: 12 }
    ],
    hasVIPBarrier: true,
    description: "Front VIP rows, center walkway and high-capacity arena seating"
  },
  theatre: {
    layoutType: "theatre",
    rows: 6,
    cols: 10,
    vipRows: ["A"],
    stageTitle: "PROSCENIUM ARCH & ORCHESTRA PIT",
    stageSubtitle: "Tiered Auditorium Stalls · Twin Access Aisles",
    aisles: [3, 7],
    sections: [
      { name: "Left Stalls", startCol: 1, endCol: 3 },
      { name: "Center Stalls", startCol: 4, endCol: 7 },
      { name: "Right Stalls", startCol: 8, endCol: 10 }
    ],
    isAuditoriumCurve: true,
    description: "Intimate theatre tiered rows with premium front tier"
  },
  conference: {
    layoutType: "conference",
    rows: 5,
    cols: 8,
    vipRows: ["A"],
    stageTitle: "KEYNOTE PODIUM & PRESENTATION SCREEN",
    stageSubtitle: "Executive Seminar Table Clusters · Center Presentation Aisle",
    aisles: [4],
    sections: [
      { name: "Seminar Block A", startCol: 1, endCol: 4 },
      { name: "Seminar Block B", startCol: 5, endCol: 8 }
    ],
    isTableLayout: true,
    description: "Spacious business layout with front executive seats"
  },
  stadium: {
    layoutType: "stadium",
    rows: 8,
    cols: 14,
    vipRows: ["A", "B"],
    stageTitle: "CENTRAL ARENA / FIELD VIEW",
    stageSubtitle: "Tiered Grandstand Bowl · North Wing, Central Stand & South Wing",
    aisles: [4, 10],
    sections: [
      { name: "North Wing", startCol: 1, endCol: 4 },
      { name: "Grandstand Center", startCol: 5, endCol: 10 },
      { name: "South Wing", startCol: 11, endCol: 14 }
    ],
    isStadiumCurved: true,
    description: "Wide tiered sports arena with wide central aisle"
  }
};

module.exports = { VENUES, LAYOUT_CONFIGS };
