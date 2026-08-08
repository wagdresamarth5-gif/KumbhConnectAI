const User = require("../models/User");
const Ride = require("../models/Ride");
const EmergencyAlert = require("../models/EmergencyAlert");
const Payment = require("../models/Payment");

// =====================================
// ADMIN DASHBOARD STATS
// =====================================

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDrivers,
      totalRides,
      pendingRides,
      acceptedRides,
      ongoingRides,
      completedRides,
      cancelledRides,
      activeEmergencies,
      successfulPayments,
      revenueData,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "driver" }),
      Ride.countDocuments(),
      Ride.countDocuments({ status: "pending" }),
      Ride.countDocuments({ status: "accepted" }),
      Ride.countDocuments({ status: "ongoing" }),
      Ride.countDocuments({ status: "completed" }),
      Ride.countDocuments({ status: "cancelled" }),
      EmergencyAlert.countDocuments({ status: "active" }),

      Payment.countDocuments({
        status: "paid",
      }),

      Payment.aggregate([
        {
          $match: {
            status: "paid",
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: "$amount",
            },
          },
        },
      ]),
    ]);

    const totalRevenue =
      revenueData.length > 0
        ? revenueData[0].totalRevenue
        : 0;

    return res.status(200).json({
      success: true,

      stats: {
        totalUsers,
        totalDrivers,
        totalRides,
        pendingRides,
        acceptedRides,
        ongoingRides,
        completedRides,
        cancelledRides,
        activeEmergencies,

        successfulPayments,
        totalRevenue,
      },
    });
  } catch (error) {
    console.error(
      "Admin Stats Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load admin dashboard stats",
    });
  }
};

// =====================================
// RECENT RIDES
// =====================================

const getRecentRides = async (
  req,
  res
) => {
  try {
    const rides =
      await Ride.find()
        .populate(
          "user",
          "name email phone"
        )
        .populate(
          "driver",
          "name email phone"
        )
        .sort({
          createdAt: -1,
        })
        .limit(10);

    return res.status(200).json({
      success: true,
      rides,
    });
  } catch (error) {
    console.error(
      "Admin Recent Rides Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load recent rides",
    });
  }
};

// =====================================
// USERS
// =====================================

const getUsers = async (
  req,
  res
) => {
  try {
    const users =
      await User.find()
        .select("-password")
        .sort({
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error(
      "Admin Users Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load users",
    });
  }
};

// =====================================
// GET EMERGENCY ALERTS
// =====================================

const getEmergencyAlerts =
  async (req, res) => {
    try {
      const alerts =
        await EmergencyAlert.find()
          .populate(
            "user",
            "name email phone"
          )
          .sort({
            createdAt: -1,
          });

      return res.status(200).json({
        success: true,
        alerts,
      });
    } catch (error) {
      console.error(
        "Admin Emergency Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load emergency alerts",
      });
    }
  };

// =====================================
// RESOLVE EMERGENCY
// =====================================

const resolveEmergencyAlert =
  async (req, res) => {
    try {
      const { id } =
        req.params;

      const alert =
        await EmergencyAlert.findById(
          id
        );

      if (!alert) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Emergency alert not found",
          });
      }

      alert.status =
        "resolved";

      await alert.save();

      return res.status(200).json({
        success: true,
        message:
          "Emergency marked as resolved",
        alert,
      });
    } catch (error) {
      console.error(
        "Resolve Emergency Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to resolve emergency alert",
      });
    }
  };

// =====================================
// GET RECENT PAYMENTS
// =====================================

const getRecentPayments =
  async (req, res) => {
    try {
      const payments =
        await Payment.find({
          status: "paid",
        })
          .populate(
            "user",
            "name email phone"
          )
          .populate(
            "ride",
            "pickup destination vehicle fare status createdAt"
          )
          .sort({
            paidAt: -1,
          })
          .limit(20);

      return res.status(200).json({
        success: true,
        payments,
      });
    } catch (error) {
      console.error(
        "Admin Payments Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load payments",
      });
    }
  };

// =====================================
// PAYMENT SUMMARY
// =====================================

const getPaymentSummary =
  async (req, res) => {
    try {
      const [
        totalPaid,
        totalPending,
        totalFailed,
        totalRefunded,
        revenueData,
      ] = await Promise.all([
        Payment.countDocuments({
          status: "paid",
        }),

        Payment.countDocuments({
          status: "pending",
        }),

        Payment.countDocuments({
          status: "failed",
        }),

        Payment.countDocuments({
          status: "refunded",
        }),

        Payment.aggregate([
          {
            $match: {
              status: "paid",
            },
          },
          {
            $group: {
              _id: null,

              revenue: {
                $sum: "$amount",
              },
            },
          },
        ]),
      ]);

      const totalRevenue =
        revenueData.length > 0
          ? revenueData[0].revenue
          : 0;

      return res.status(200).json({
        success: true,

        summary: {
          totalPaid,
          totalPending,
          totalFailed,
          totalRefunded,
          totalRevenue,
        },
      });
    } catch (error) {
      console.error(
        "Payment Summary Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load payment summary",
      });
    }
  };

module.exports = {
  getDashboardStats,
  getRecentRides,
  getUsers,
  getEmergencyAlerts,
  resolveEmergencyAlert,
  getRecentPayments,
  getPaymentSummary,
};