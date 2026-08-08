const CrowdLocation = require("../models/CrowdLocation");

// =====================================
// GET ALL CROWD LOCATIONS
// =====================================

const getCrowdLocations = async (req, res) => {
  try {
    const locations = await CrowdLocation.find().sort({
      updatedAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: locations.length,
      locations,
    });
  } catch (error) {
    console.error("Get Crowd Locations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch crowd locations",
    });
  }
};

// =====================================
// CREATE CROWD LOCATION
// ADMIN ONLY LATER
// =====================================

const createCrowdLocation = async (req, res) => {
  try {
    const {
      name,
      latitude,
      longitude,
      crowdLevel,
      peopleCount,
      description,
    } = req.body;

    if (
      !name ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, latitude and longitude are required",
      });
    }

    const location = await CrowdLocation.create({
      name,
      latitude,
      longitude,
      crowdLevel: crowdLevel || "low",
      peopleCount: peopleCount || 0,
      description: description || "",
    });

    return res.status(201).json({
      success: true,
      message: "Crowd location created successfully",
      location,
    });
  } catch (error) {
    console.error("Create Crowd Location Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create crowd location",
    });
  }
};

// =====================================
// UPDATE CROWD STATUS
// =====================================

const updateCrowdLocation = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      crowdLevel,
      peopleCount,
      description,
    } = req.body;

    const location = await CrowdLocation.findById(id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Crowd location not found",
      });
    }

    if (crowdLevel !== undefined) {
      location.crowdLevel = crowdLevel;
    }

    if (peopleCount !== undefined) {
      location.peopleCount = peopleCount;
    }

    if (description !== undefined) {
      location.description = description;
    }

    await location.save();

    return res.status(200).json({
      success: true,
      message: "Crowd location updated successfully",
      location,
    });
  } catch (error) {
    console.error("Update Crowd Location Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update crowd location",
    });
  }
};

module.exports = {
  getCrowdLocations,
  createCrowdLocation,
  updateCrowdLocation,
};