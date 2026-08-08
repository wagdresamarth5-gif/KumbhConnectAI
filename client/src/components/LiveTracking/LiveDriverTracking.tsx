"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

type Props = {
  rideId: string;
};

export default function LiveDriverTracking({ rideId }: Props) {
  const [tracking, setTracking] = useState(false);

  const [latitude, setLatitude] =
    useState<number | null>(null);

  const [longitude, setLongitude] =
    useState<number | null>(null);

  const [message, setMessage] =
    useState("");

  const socketRef =
    useRef<Socket | null>(null);

  const watchIdRef =
    useRef<number | null>(null);

  useEffect(() => {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000";

    const socket = io(apiUrl, {
      transports: [
        "websocket",
        "polling",
      ],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log(
        "Socket connected:",
        socket.id
      );

      // Join this specific ride room
      socket.emit(
        "joinRide",
        rideId
      );
    });

    socket.on(
      "connect_error",
      (error) => {
        console.log(
          "Socket connection error:",
          error.message
        );
      }
    );

    socket.on("disconnect", () => {
      console.log(
        "Socket disconnected"
      );
    });

    return () => {
      if (
        watchIdRef.current !== null
      ) {
        navigator.geolocation.clearWatch(
          watchIdRef.current
        );

        watchIdRef.current = null;
      }

      socket.disconnect();
    };
  }, [rideId]);

  const sendLocation = (
    latitude: number,
    longitude: number
  ) => {
    socketRef.current?.emit(
      "driverLocation",
      {
        rideId,
        latitude,
        longitude,
      }
    );
  };

  const startTracking = () => {
    setMessage("");

    if (!navigator.geolocation) {
      setMessage(
        "❌ Geolocation is not supported by this browser."
      );

      return;
    }

    setMessage(
      "📍 Getting your location..."
    );

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat =
          position.coords.latitude;

        const lng =
          position.coords.longitude;

        setLatitude(lat);
        setLongitude(lng);

        setTracking(true);

        setMessage(
          "✅ Live location started."
        );

        // Make sure driver joins ride room
        socketRef.current?.emit(
          "joinRide",
          rideId
        );

        // Send first location immediately
        sendLocation(
          lat,
          lng
        );

        const watchId =
          navigator.geolocation.watchPosition(
            (newPosition) => {
              const newLat =
                newPosition.coords
                  .latitude;

              const newLng =
                newPosition.coords
                  .longitude;

              setLatitude(
                newLat
              );

              setLongitude(
                newLng
              );

              // Send continuous updates
              sendLocation(
                newLat,
                newLng
              );
            },

            (error) => {
              console.log(
                "Geolocation error:",
                error.code,
                error.message
              );

              if (
                error.code === 1
              ) {
                setMessage(
                  "❌ Location permission denied."
                );
              } else if (
                error.code === 2
              ) {
                setMessage(
                  "❌ Location unavailable."
                );
              } else if (
                error.code === 3
              ) {
                setMessage(
                  "❌ Location request timed out."
                );
              } else {
                setMessage(
                  "❌ Unable to get location."
                );
              }
            },

            {
              enableHighAccuracy:
                false,

              timeout: 20000,

              maximumAge: 5000,
            }
          );

        watchIdRef.current =
          watchId;
      },

      (error) => {
        console.log(
          "Initial geolocation error:",
          error.code,
          error.message
        );

        if (error.code === 1) {
          setMessage(
            "❌ Location permission denied. Allow location access."
          );
        } else if (
          error.code === 2
        ) {
          setMessage(
            "❌ Location unavailable. Turn on Windows Location Services."
          );
        } else if (
          error.code === 3
        ) {
          setMessage(
            "❌ Location request timed out."
          );
        } else {
          setMessage(
            "❌ Unable to get your location."
          );
        }

        setTracking(false);
      },

      {
        enableHighAccuracy:
          false,

        timeout: 20000,

        maximumAge: 10000,
      }
    );
  };

  const stopTracking = () => {
    if (
      watchIdRef.current !== null
    ) {
      navigator.geolocation.clearWatch(
        watchIdRef.current
      );

      watchIdRef.current =
        null;
    }

    setTracking(false);

    setMessage(
      "⛔ Live location stopped."
    );
  };

  return (
    <div className="rounded-2xl bg-slate-900 p-6">

      <div className="mb-5 flex items-center justify-between">

        <div>
          <h3 className="text-xl font-bold text-white">
            📍 Live Driver Tracking
          </h3>

          <p className="mt-1 text-sm text-gray-400">
            Share your current location during the ride.
          </p>
        </div>

        <div
          className={`rounded-full px-4 py-2 text-sm font-bold ${
            tracking
              ? "bg-green-600 text-white"
              : "bg-red-600 text-white"
          }`}
        >
          {tracking
            ? "● LIVE"
            : "● OFFLINE"}
        </div>

      </div>

      {latitude !== null &&
        longitude !== null && (
          <div className="mb-5 grid grid-cols-2 gap-4">

            <div className="rounded-xl bg-slate-800 p-4">

              <p className="text-sm text-gray-400">
                Latitude
              </p>

              <p className="mt-1 font-semibold text-white">
                {latitude.toFixed(6)}
              </p>

            </div>

            <div className="rounded-xl bg-slate-800 p-4">

              <p className="text-sm text-gray-400">
                Longitude
              </p>

              <p className="mt-1 font-semibold text-white">
                {longitude.toFixed(6)}
              </p>

            </div>

          </div>
        )}

      {message && (
        <div className="mb-4 rounded-xl bg-slate-800 p-3 text-center text-sm text-white">
          {message}
        </div>
      )}

      {!tracking ? (
        <button
          type="button"
          onClick={
            startTracking
          }
          className="w-full rounded-xl bg-green-600 p-3 font-bold text-white hover:bg-green-700"
        >
          📍 Start Live Location
        </button>
      ) : (
        <button
          type="button"
          onClick={
            stopTracking
          }
          className="w-full rounded-xl bg-red-600 p-3 font-bold text-white hover:bg-red-700"
        >
          Stop Live Location
        </button>
      )}

    </div>
  );
}