const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const rideRoutes = require("./routes/rideRoutes");
const driverRoutes = require("./routes/driverRoutes");
const adminRoutes = require("./routes/adminRoutes");
const crowdRoutes = require("./routes/crowdRoutes");
const emergencyRoutes = require("./routes/emergencyRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

const server = http.createServer(app);

// =====================================
// ALLOWED FRONTEND ORIGINS
// =====================================

const allowedOrigins = [
  "http://localhost:3000",
  "https://kumbh-connect-ai.vercel.app",
];

// =====================================
// SOCKET.IO
// =====================================

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    credentials: true,
  },
});

app.set("io", io);

// =====================================
// DATABASE
// =====================================

connectDB();

// =====================================
// CORS
// =====================================

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow tools / server-to-server requests
      // that do not send an Origin header.
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked by CORS:", origin);

      return callback(
        new Error("Not allowed by CORS")
      );
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

app.use(express.json());

// =====================================
// TEST ROUTE
// =====================================

app.get("/", (req, res) => {
  res.json({
    message:
      "🚀 Kumbh Connect AI Backend is Running!",
  });
});

// =====================================
// API ROUTES
// =====================================

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/rides",
  rideRoutes
);

app.use(
  "/api/driver",
  driverRoutes
);

app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/crowd",
  crowdRoutes
);

app.use(
  "/api/emergency",
  emergencyRoutes
);

app.use(
  "/api/payments",
  paymentRoutes
);

// =====================================
// SOCKET EVENTS
// =====================================

io.on(
  "connection",
  (socket) => {
    console.log(
      "🟢 Socket connected:",
      socket.id
    );

    socket.on(
      "joinRide",
      (rideId) => {
        if (!rideId) {
          return;
        }

        socket.join(
          rideId
        );

        console.log(
          `🚕 Socket ${socket.id} joined ride ${rideId}`
        );
      }
    );

    socket.on(
      "driverLocation",
      ({
        rideId,
        latitude,
        longitude,
      }) => {
        if (
          !rideId ||
          latitude === undefined ||
          longitude === undefined
        ) {
          return;
        }

        io.to(
          rideId
        ).emit(
          "driverLocationUpdate",
          {
            rideId,
            latitude,
            longitude,
            updatedAt:
              new Date().toISOString(),
          }
        );
      }
    );

    socket.on(
      "disconnect",
      () => {
        console.log(
          "🔴 Socket disconnected:",
          socket.id
        );
      }
    );
  }
);

// =====================================
// 404
// =====================================

app.use(
  (req, res) => {
    res.status(404).json({
      success: false,
      message:
        "Route not found",
    });
  }
);

// =====================================
// SERVER
// =====================================

const PORT =
  process.env.PORT ||
  5000;

server.listen(
  PORT,
  () => {
    console.log(
      `🚀 Server running on port ${PORT}`
    );
  }
);