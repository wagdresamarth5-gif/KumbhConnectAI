const express = require("express");

const router = express.Router();

const {
  createEmergencyAlert,
  getMyEmergencyAlerts,
} = require("../controllers/emergencyController");

const {
  protect,
} = require("../middleware/authMiddleware");

router.use(protect);

router.post("/", createEmergencyAlert);

router.get(
  "/my-alerts",
  getMyEmergencyAlerts
);

module.exports = router;