const express = require("express");

const router = express.Router();

const {
  getAvailableRides,
  acceptRide,
  getMyDriverRides,
  updateRideStatus,
} = require("../controllers/driverController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  authorizeRoles,
} = require("../middleware/roleMiddleware");


// All routes below require:
// 1. Valid JWT
// 2. Driver role

router.use(protect);
router.use(authorizeRoles("driver"));


// Available pending rides
router.get("/rides/available", getAvailableRides);


// Driver's accepted/current/history rides
router.get("/rides/my-rides", getMyDriverRides);


// Accept ride
router.patch(
  "/rides/:rideId/accept",
  acceptRide
);


// Start / complete ride
router.patch(
  "/rides/:rideId/status",
  updateRideStatus
);


module.exports = router;