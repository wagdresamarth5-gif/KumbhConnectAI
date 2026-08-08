const express = require("express");

const router = express.Router();

const {
  getDashboardStats,
  getRecentRides,
  getUsers,
  getEmergencyAlerts,
  resolveEmergencyAlert,
  getRecentPayments,
  getPaymentSummary,
} = require("../controllers/adminController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  authorizeRoles,
} = require("../middleware/roleMiddleware");

// =====================================
// ADMIN AUTH
// =====================================

router.use(protect);

router.use(
  authorizeRoles("admin")
);

// =====================================
// DASHBOARD
// =====================================

router.get(
  "/stats",
  getDashboardStats
);

// =====================================
// RIDES
// =====================================

router.get(
  "/rides/recent",
  getRecentRides
);

// =====================================
// USERS
// =====================================

router.get(
  "/users",
  getUsers
);

// =====================================
// EMERGENCIES
// =====================================

router.get(
  "/emergencies",
  getEmergencyAlerts
);

router.patch(
  "/emergencies/:id/resolve",
  resolveEmergencyAlert
);

// =====================================
// PAYMENTS
// =====================================

router.get(
  "/payments/recent",
  getRecentPayments
);

router.get(
  "/payments/summary",
  getPaymentSummary
);

module.exports = router;