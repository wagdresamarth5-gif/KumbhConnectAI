const mongoose = require("mongoose");
require("dotenv").config();

const CrowdLocation = require("../models/CrowdLocation");

const seedCrowd = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("✅ MongoDB Connected");

    await CrowdLocation.deleteMany({});

    const locations = [
      {
        name: "Ramkund",
        latitude: 20.0116,
        longitude: 73.7906,
        crowdLevel: "high",
        peopleCount: 8500,
        description:
          "Heavy pilgrim movement near Ramkund and Godavari ghats.",
      },
      {
        name: "Panchavati",
        latitude: 20.0146,
        longitude: 73.7924,
        crowdLevel: "high",
        peopleCount: 7200,
        description:
          "High crowd concentration near major temples and pilgrimage routes.",
      },
      {
        name: "Nashik Road Railway Station",
        latitude: 19.9505,
        longitude: 73.8415,
        crowdLevel: "medium",
        peopleCount: 4200,
        description:
          "Moderate crowd due to arriving trains and passenger movement.",
      },
      {
        name: "Sadhugram",
        latitude: 20.0308,
        longitude: 73.8172,
        crowdLevel: "medium",
        peopleCount: 3600,
        description:
          "Moderate crowd around temporary camps and religious gatherings.",
      },
      {
        name: "Trimbakeshwar Road",
        latitude: 19.9892,
        longitude: 73.7451,
        crowdLevel: "low",
        peopleCount: 1700,
        description:
          "Relatively low crowd flow compared with central pilgrimage areas.",
      },
    ];

    await CrowdLocation.insertMany(locations);

    console.log("✅ Crowd locations seeded successfully");

    process.exit(0);
  } catch (error) {
    console.error("❌ Crowd Seed Error:", error);

    process.exit(1);
  }
};

seedCrowd();