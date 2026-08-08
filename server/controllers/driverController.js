const Ride = require("../models/Ride");

// =====================================
// GET AVAILABLE RIDES
// =====================================

const getAvailableRides = async (
  req,
  res
) => {
  try {
    const rides =
      await Ride.find({
        status: "pending",
        driver: null,
      })
        .populate(
          "user",
          "name phone"
        )
        .sort({
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      count: rides.length,
      rides,
    });
  } catch (error) {
    console.error(
      "Get Available Rides Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch available rides",
    });
  }
};

// =====================================
// ACCEPT RIDE
// =====================================

const acceptRide = async (
  req,
  res
) => {
  try {
    const { rideId } =
      req.params;

    const ride =
      await Ride.findOneAndUpdate(
        {
          _id: rideId,
          status: "pending",
          driver: null,
        },
        {
          $set: {
            driver:
              req.user._id,

            status:
              "accepted",

            acceptedAt:
              new Date(),
          },
        },
        {
          new: true,
        }
      )
        .populate(
          "user",
          "name phone"
        )
        .populate(
          "driver",
          "name email phone"
        );

    if (!ride) {
      return res.status(409).json({
        success: false,
        message:
          "This ride is no longer available or has already been accepted",
      });
    }

    // Real-time passenger notification
    const io =
      req.app.get("io");

    io.to(
      ride._id.toString()
    ).emit(
      "rideStatusChanged",
      {
        rideId:
          ride._id.toString(),

        status:
          "accepted",

        updatedAt:
          new Date().toISOString(),
      }
    );

    return res.status(200).json({
      success: true,
      message:
        "Ride accepted successfully",
      ride,
    });
  } catch (error) {
    console.error(
      "Accept Ride Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to accept ride",
    });
  }
};

// =====================================
// GET DRIVER RIDES
// =====================================

const getMyDriverRides =
  async (req, res) => {
    try {
      const rides =
        await Ride.find({
          driver:
            req.user._id,
        })
          .populate(
            "user",
            "name phone"
          )
          .sort({
            createdAt: -1,
          });

      return res
        .status(200)
        .json({
          success: true,
          count:
            rides.length,
          rides,
        });
    } catch (error) {
      console.error(
        "Get Driver Rides Error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Unable to fetch driver rides",
        });
    }
  };

// =====================================
// UPDATE RIDE STATUS
// =====================================

const updateRideStatus =
  async (req, res) => {
    try {
      const { rideId } =
        req.params;

      const { status } =
        req.body;

      const ride =
        await Ride.findOne({
          _id: rideId,
          driver:
            req.user._id,
        });

      if (!ride) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Ride not found",
          });
      }

      // ACCEPTED → ONGOING
      if (
        status === "ongoing"
      ) {
        if (
          ride.status !==
          "accepted"
        ) {
          return res
            .status(400)
            .json({
              success: false,
              message:
                "Only an accepted ride can be started",
            });
        }

        ride.status =
          "ongoing";

        ride.startedAt =
          new Date();
      }

      // ONGOING → COMPLETED
      else if (
        status ===
        "completed"
      ) {
        if (
          ride.status !==
          "ongoing"
        ) {
          return res
            .status(400)
            .json({
              success: false,
              message:
                "Only an ongoing ride can be completed",
            });
        }

        ride.status =
          "completed";

        ride.completedAt =
          new Date();
      } else {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid ride status",
          });
      }

      await ride.save();

      // =====================================
      // REAL-TIME STATUS UPDATE
      // =====================================

      const io =
        req.app.get("io");

      io.to(
        ride._id.toString()
      ).emit(
        "rideStatusChanged",
        {
          rideId:
            ride._id.toString(),

          status:
            ride.status,

          updatedAt:
            new Date().toISOString(),
        }
      );

      return res
        .status(200)
        .json({
          success: true,

          message:
            `Ride status updated to ${ride.status}`,

          ride,
        });
    } catch (error) {
      console.error(
        "Update Ride Status Error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to update ride status",
        });
    }
  };

module.exports = {
  getAvailableRides,
  acceptRide,
  getMyDriverRides,
  updateRideStatus,
};