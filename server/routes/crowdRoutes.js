const express = require("express");

const router = express.Router();

const {
  getCrowdLocations,
  createCrowdLocation,
  updateCrowdLocation,
} = require("../controllers/crowdController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  authorizeRoles,
} = require("../middleware/roleMiddleware");

// Public crowd data
router.get("/", getCrowdLocations);

// Admin only
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createCrowdLocation
);

// Admin only
router.patch(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateCrowdLocation
);

module.exports = router;