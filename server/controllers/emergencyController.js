const EmergencyAlert = require("../models/EmergencyAlert");

// CREATE SOS ALERT
const createEmergencyAlert = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      message,
    } = req.body;

    if (
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Location is required",
      });
    }

    const alert = await EmergencyAlert.create({
      user: req.user._id,
      latitude,
      longitude,
      message:
        message ||
        "Emergency assistance required",
    });

    return res.status(201).json({
      success: true,
      message: "SOS alert created successfully",
      alert,
    });
  } catch (error) {
    console.error("Emergency Alert Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create SOS alert",
    });
  }
};

// GET USER ALERTS
const getMyEmergencyAlerts = async (req, res) => {
  try {
    const alerts = await EmergencyAlert.find({
      user: req.user._id,
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      alerts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch emergency alerts",
    });
  }
};

module.exports = {
  createEmergencyAlert,
  getMyEmergencyAlerts,
};