const express = require("express");

const router = express.Router();

const {
  payForRide,
  getRidePayment,
  getMyPayments,
} = require("../controllers/paymentController");

const {
  protect,
} = require("../middleware/authMiddleware");

router.use(protect);

router.post(
  "/ride/:rideId/pay",
  payForRide
);

router.get(
  "/ride/:rideId",
  getRidePayment
);

router.get(
  "/my-payments",
  getMyPayments
);

module.exports = router;