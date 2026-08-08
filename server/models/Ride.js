const mongoose = require("mongoose");

const coordinateSchema = new mongoose.Schema(
  {
    latitude: {
      type: Number,
      required: true,
    },

    longitude: {
      type: Number,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const rideSchema =
  new mongoose.Schema(
    {
      user: {
        type:
          mongoose.Schema.Types
            .ObjectId,

        ref: "User",

        required: true,
      },

      driver: {
        type:
          mongoose.Schema.Types
            .ObjectId,

        ref: "User",

        default: null,
      },

      pickup: {
        type: String,
        required: true,
        trim: true,
      },

      destination: {
        type: String,
        required: true,
        trim: true,
      },

      pickupCoordinates: {
        type: coordinateSchema,
        required: true,
      },

      destinationCoordinates: {
        type: coordinateSchema,
        required: true,
      },

      distanceKm: {
        type: Number,
        required: true,
        min: 0,
      },

      durationMinutes: {
        type: Number,
        required: true,
        min: 0,
      },

      vehicle: {
        type: String,

        enum: [
          "Auto",
          "Taxi",
          "Bus",
          "Electric Shuttle",
        ],

        required: true,
      },

      passengers: {
        type: Number,
        required: true,
        min: 1,
        max: 10,
      },

      fare: {
        type: Number,
        required: true,
        min: 0,
      },

      status: {
        type: String,

        enum: [
          "pending",
          "accepted",
          "ongoing",
          "completed",
          "cancelled",
        ],

        default: "pending",
      },

      acceptedAt: {
        type: Date,
        default: null,
      },

      startedAt: {
        type: Date,
        default: null,
      },

      completedAt: {
        type: Date,
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.model(
    "Ride",
    rideSchema
  );