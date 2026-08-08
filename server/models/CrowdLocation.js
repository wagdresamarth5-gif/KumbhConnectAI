const mongoose = require("mongoose");

const crowdLocationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    latitude: {
      type: Number,
      required: true,
    },

    longitude: {
      type: Number,
      required: true,
    },

    crowdLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },

    peopleCount: {
      type: Number,
      default: 0,
    },

    description: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CrowdLocation", crowdLocationSchema);