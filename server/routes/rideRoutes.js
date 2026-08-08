const express = require("express");

const router = express.Router();

const {
  createRide,
  getMyRides,
} = require("../controllers/rideController");

const {
  protect,
} = require("../middleware/authMiddleware");

// Book a ride
router.post("/", protect, createRide);

// Get logged-in user's rides
router.get("/my-rides", protect, getMyRides);

module.exports = router;