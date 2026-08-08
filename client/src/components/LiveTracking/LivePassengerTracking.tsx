"use client";

import dynamic from "next/dynamic";
import {
  useEffect,
  useState,
} from "react";

import {
  io,
  Socket,
} from "socket.io-client";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type Props = {
  rideId: string;

  currentStatus: string;

  pickupCoordinates?:
    Coordinates | null;

  destinationCoordinates?:
    Coordinates | null;
};

const PassengerTrackingMap =
  dynamic(
    () =>
      import(
        "./PassengerTrackingMap"
      ),
    {
      ssr: false,

      loading: () => (
        <div className="flex h-[430px] items-center justify-center rounded-2xl bg-slate-700 text-white">
          Loading live tracking map...
        </div>
      ),
    }
  );

export default function LivePassengerTracking({
  rideId,
  currentStatus,
  pickupCoordinates,
  destinationCoordinates,
}: Props) {
  const [
    connected,
    setConnected,
  ] = useState(false);

  const [
    driverLocation,
    setDriverLocation,
  ] =
    useState<Coordinates | null>(
      null
    );

  const [
    liveStatus,
    setLiveStatus,
  ] =
    useState(
      currentStatus
    );

  const [
    lastUpdated,
    setLastUpdated,
  ] = useState("");

  useEffect(() => {
    setLiveStatus(
      currentStatus
    );
  }, [currentStatus]);

  useEffect(() => {
    const apiUrl =
      process.env
        .NEXT_PUBLIC_API_URL ||
      "http://localhost:5000";

    const socket: Socket =
      io(apiUrl, {
        transports: [
          "websocket",
          "polling",
        ],
      });

    socket.on(
      "connect",
      () => {
        console.log(
          "Passenger socket connected:",
          socket.id
        );

        setConnected(true);

        socket.emit(
          "joinRide",
          rideId
        );
      }
    );

    // =====================================
    // DRIVER LOCATION
    // =====================================

    socket.on(
      "driverLocationUpdate",
      (data) => {
        if (
          data.rideId !==
          rideId
        ) {
          return;
        }

        setDriverLocation({
          latitude:
            Number(
              data.latitude
            ),

          longitude:
            Number(
              data.longitude
            ),
        });

        setLastUpdated(
          data.updatedAt ||
            new Date().toISOString()
        );
      }
    );

    // =====================================
    // RIDE STATUS
    // =====================================

    socket.on(
      "rideStatusChanged",
      (data) => {
        if (
          data.rideId !==
          rideId
        ) {
          return;
        }

        console.log(
          "Ride status changed:",
          data.status
        );

        setLiveStatus(
          data.status
        );

        setLastUpdated(
          data.updatedAt ||
            new Date().toISOString()
        );
      }
    );

    socket.on(
      "disconnect",
      () => {
        setConnected(
          false
        );
      }
    );

    socket.on(
      "connect_error",
      (error) => {
        console.log(
          "Passenger socket error:",
          error.message
        );

        setConnected(
          false
        );
      }
    );

    return () => {
      socket.off(
        "driverLocationUpdate"
      );

      socket.off(
        "rideStatusChanged"
      );

      socket.disconnect();
    };
  }, [rideId]);

  const statusStyle =
    liveStatus ===
    "completed"
      ? "bg-green-600"
      : liveStatus ===
        "ongoing"
      ? "bg-blue-600"
      : liveStatus ===
        "accepted"
      ? "bg-orange-500"
      : "bg-yellow-500 text-black";

  return (
    <div className="mt-6 rounded-2xl bg-slate-900 p-6">

      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h3 className="text-xl font-bold">
            🚕 Live Ride Tracking
          </h3>

          <p className="mt-1 text-sm text-gray-400">
            Track your driver and ride status in real time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <span
            className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${statusStyle}`}
          >
            {liveStatus}
          </span>

          <span
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              connected
                ? "bg-green-600"
                : "bg-red-600"
            }`}
          >
            {connected
              ? "● LIVE"
              : "● DISCONNECTED"}
          </span>

        </div>
      </div>

      {liveStatus ===
        "accepted" && (
        <div className="mb-4 rounded-xl bg-orange-500/20 p-4 text-center text-orange-300">
          🚕 Driver has accepted your ride.
        </div>
      )}

      {liveStatus ===
        "ongoing" && (
        <div className="mb-4 rounded-xl bg-blue-500/20 p-4 text-center text-blue-300">
          🛣️ Your ride is now in progress.
        </div>
      )}

      {liveStatus ===
        "completed" && (
        <div className="mb-4 rounded-xl bg-green-500/20 p-4 text-center text-green-300">
          ✅ Your ride has been completed successfully.
        </div>
      )}

      <PassengerTrackingMap
        driverLocation={
          driverLocation
        }
        pickupCoordinates={
          pickupCoordinates
        }
        destinationCoordinates={
          destinationCoordinates
        }
      />

      {!driverLocation ? (
        <div className="mt-4 rounded-xl bg-slate-800 p-4 text-center text-gray-300">
          Waiting for driver location...
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-800 p-4">
            <p className="text-sm text-gray-400">
              Driver Latitude
            </p>

            <p className="mt-1 font-bold">
              {driverLocation.latitude.toFixed(
                6
              )}
            </p>
          </div>

          <div className="rounded-xl bg-slate-800 p-4">
            <p className="text-sm text-gray-400">
              Driver Longitude
            </p>

            <p className="mt-1 font-bold">
              {driverLocation.longitude.toFixed(
                6
              )}
            </p>
          </div>

          <div className="rounded-xl bg-slate-800 p-4">
            <p className="text-sm text-gray-400">
              Last Update
            </p>

            <p className="mt-1 font-bold">
              {lastUpdated
                ? new Date(
                    lastUpdated
                  ).toLocaleTimeString()
                : "-"}
            </p>
          </div>

        </div>
      )}

    </div>
  );
}