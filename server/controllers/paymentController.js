const Payment = require("../models/Payment");
const Ride = require("../models/Ride");

// =====================================
// CREATE / COMPLETE PAYMENT
// =====================================

const payForRide = async (req, res) => {
  try {
    const { rideId } = req.params;
    const { method } = req.body;

    const allowedMethods = [
      "UPI",
      "Card",
      "Cash",
      "Wallet",
    ];

    if (!allowedMethods.includes(method)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const ride = await Ride.findOne({
      _id: rideId,
      user: req.user._id,
    });

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: "Ride not found",
      });
    }

    if (ride.status !== "completed") {
      return res.status(400).json({
        success: false,
        message:
          "Payment is available only after the ride is completed",
      });
    }

    const existingPayment = await Payment.findOne({
      ride: rideId,
    });

    if (
      existingPayment &&
      existingPayment.status === "paid"
    ) {
      return res.status(400).json({
        success: false,
        message: "This ride has already been paid",
      });
    }

    const transactionId =
      "KCA-" +
      Date.now() +
      "-" +
      Math.floor(Math.random() * 100000);

    let payment;

    if (existingPayment) {
      existingPayment.amount = ride.fare;
      existingPayment.method = method;
      existingPayment.status = "paid";
      existingPayment.transactionId =
        transactionId;
      existingPayment.paidAt = new Date();

      payment = await existingPayment.save();
    } else {
      payment = await Payment.create({
        user: req.user._id,
        ride: ride._id,
        amount: ride.fare,
        method,
        status: "paid",
        transactionId,
        paidAt: new Date(),
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment successful",
      payment,
    });
  } catch (error) {
    console.error("Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process payment",
    });
  }
};

// =====================================
// GET PAYMENT FOR A RIDE
// =====================================

const getRidePayment = async (req, res) => {
  try {
    const { rideId } = req.params;

    const payment = await Payment.findOne({
      ride: rideId,
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error("Get Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payment",
    });
  }
};

// =====================================
// GET MY PAYMENTS
// =====================================

const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      user: req.user._id,
    })
      .populate(
        "ride",
        "pickup destination vehicle fare status createdAt"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error("Get Payments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payments",
    });
  }
};

module.exports = {
  payForRide,
  getRidePayment,
  getMyPayments,
};