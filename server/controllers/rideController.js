const Ride = require("../models/Ride");

// =====================================
// CREATE RIDE
// =====================================

const createRide = async (
  req,
  res
) => {
  try {
    const {
      pickup,
      destination,
      pickupCoordinates,
      destinationCoordinates,
      distanceKm,
      durationMinutes,
      vehicle,
      passengers,
      fare,
    } = req.body;

    if (
      !pickup ||
      !destination ||
      !pickupCoordinates ||
      !destinationCoordinates ||
      distanceKm === undefined ||
      durationMinutes === undefined ||
      !vehicle ||
      !passengers ||
      fare === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide all ride details",
      });
    }

    const ride =
      await Ride.create({
        user: req.user._id,

        pickup,
        destination,

        pickupCoordinates,
        destinationCoordinates,

        distanceKm,
        durationMinutes,

        vehicle,
        passengers,
        fare,
      });

    return res.status(201).json({
      success: true,

      message:
        "Ride booked successfully",

      ride,
    });
  } catch (error) {
    console.error(
      "Create Ride Error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Server error while booking ride",
    });
  }
};

// =====================================
// MY RIDES
// =====================================

const getMyRides = async (
  req,
  res
) => {
  try {
    const rides =
      await Ride.find({
        user: req.user._id,
      }).sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,

      count: rides.length,

      rides,
    });
  } catch (error) {
    console.error(
      "Get Rides Error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Server error while fetching rides",
    });
  }
};

module.exports = {
  createRide,
  getMyRides,
};