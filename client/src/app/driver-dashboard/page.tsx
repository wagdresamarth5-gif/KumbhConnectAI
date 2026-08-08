"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "../../components/Navbar/Navbar";
import LiveDriverTracking from "../../components/LiveTracking/LiveDriverTracking";

type RideUser = {
  _id?: string;
  name: string;
  phone: string;
};

type Ride = {
  _id: string;
  user: RideUser;
  pickup: string;
  destination: string;
  vehicle: string;
  passengers: number;
  fare: number;
  status: string;
  createdAt: string;
};

export default function DriverDashboard() {
  const router = useRouter();

  const [availableRides, setAvailableRides] = useState<Ride[]>([]);
  const [myRides, setMyRides] = useState<Ride[]>([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    router.replace("/login");
  };

  // =====================================
  // AVAILABLE RIDES
  // =====================================

  const fetchAvailableRides = async () => {
    const token = getToken();

    if (!token) {
      handleUnauthorized();
      return;
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/driver/rides/available`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
      handleUnauthorized();
      return;
    }

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to load available rides"
      );
    }

    setAvailableRides(data.rides || []);
  };

  // =====================================
  // DRIVER RIDES
  // =====================================

  const fetchMyRides = async () => {
    const token = getToken();

    if (!token) {
      handleUnauthorized();
      return;
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/driver/rides/my-rides`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
      handleUnauthorized();
      return;
    }

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to load driver rides"
      );
    }

    setMyRides(data.rides || []);
  };

  // =====================================
  // LOAD DASHBOARD
  // =====================================

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
          handleUnauthorized();
          return;
        }

        const user = JSON.parse(storedUser);

        if (user.role !== "driver") {
          setError("Driver access only.");
          return;
        }

        await Promise.all([
          fetchAvailableRides(),
          fetchMyRides(),
        ]);
      } catch (error) {
        console.error("Driver Dashboard Error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load driver dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // =====================================
  // ACCEPT RIDE
  // =====================================

  const acceptRide = async (rideId: string) => {
    const token = getToken();

    if (!token) {
      handleUnauthorized();
      return;
    }

    try {
      setActionLoading(rideId);
      setError("");
      setMessage("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/driver/rides/${rideId}/accept`,
        {
          method: "PATCH",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        setError(data.message || "Unable to accept ride");
        return;
      }

      setMessage("✅ Ride accepted successfully.");

      // Immediately remove from available rides
      setAvailableRides((current) =>
        current.filter((ride) => ride._id !== rideId)
      );

      // Immediately add accepted ride
      if (data.ride) {
        setMyRides((current) => [
          data.ride,
          ...current.filter((ride) => ride._id !== rideId),
        ]);
      }

      await fetchMyRides();
    } catch (error) {
      console.error("Accept ride error:", error);

      setError("Unable to connect to backend.");
    } finally {
      setActionLoading("");
    }
  };

  // =====================================
  // START / COMPLETE RIDE
  // =====================================

  const updateStatus = async (
    rideId: string,
    newStatus: "ongoing" | "completed"
  ) => {
    const token = getToken();

    if (!token) {
      handleUnauthorized();
      return;
    }

    try {
      setActionLoading(rideId);
      setError("");
      setMessage("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/driver/rides/${rideId}/status`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      console.log("Ride status response:", data);

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        setError(
          data.message || "Unable to update ride status"
        );
        return;
      }

      // IMPORTANT:
      // Update the dashboard immediately
      setMyRides((currentRides) =>
        currentRides.map((ride) =>
          ride._id === rideId
            ? {
                ...ride,
                ...data.ride,
                status: newStatus,
              }
            : ride
        )
      );

      if (newStatus === "ongoing") {
        setMessage("🚕 Ride started successfully.");
      }

      if (newStatus === "completed") {
        setMessage("✅ Ride completed successfully.");
      }

      // Confirm latest MongoDB data too
      await fetchMyRides();
    } catch (error) {
      console.error("Status update error:", error);

      setError("Unable to connect to backend.");
    } finally {
      setActionLoading("");
    }
  };

  // =====================================
  // UI
  // =====================================

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-950 px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">

          <div className="mb-10">
            <h1 className="text-4xl font-bold">
              🚖 Driver Dashboard
            </h1>

            <p className="mt-2 text-gray-400">
              Accept rides and manage your active trips.
            </p>
          </div>

          {message && (
            <div className="mb-6 rounded-xl bg-green-600 p-4 text-center font-semibold">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-xl bg-red-600 p-4 text-center font-semibold">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl bg-slate-800 p-10 text-center">
              Loading driver dashboard...
            </div>
          ) : (
            <>
              {/* ===================== */}
              {/* AVAILABLE RIDES */}
              {/* ===================== */}

              <section className="mb-14">

                <div className="mb-6 flex items-center justify-between">

                  <h2 className="text-3xl font-bold">
                    Available Rides
                  </h2>

                  <span className="rounded-full bg-orange-500 px-4 py-2 font-semibold">
                    {availableRides.length} available
                  </span>

                </div>

                {availableRides.length === 0 ? (
                  <div className="rounded-2xl bg-slate-800 p-8 text-center text-gray-300">
                    No pending rides are available.
                  </div>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2">

                    {availableRides.map((ride) => (
                      <div
                        key={ride._id}
                        className="rounded-2xl bg-slate-800 p-6"
                      >

                        <div className="mb-5 flex justify-between">

                          <span className="rounded-full bg-yellow-500 px-3 py-1 text-sm font-bold text-black">
                            Pending
                          </span>

                          <span className="text-2xl font-bold text-orange-400">
                            ₹{ride.fare}
                          </span>

                        </div>

                        <p className="text-sm text-gray-400">
                          PICKUP
                        </p>

                        <p className="text-xl font-bold">
                          {ride.pickup}
                        </p>

                        <p className="my-3 text-orange-400">
                          ↓
                        </p>

                        <p className="text-sm text-gray-400">
                          DESTINATION
                        </p>

                        <p className="text-xl font-bold">
                          {ride.destination}
                        </p>

                        <div className="mt-5 rounded-xl bg-slate-700 p-4">

                          <p>
                            🚘 {ride.vehicle}
                          </p>

                          <p className="mt-2">
                            👥 {ride.passengers} passenger
                            {ride.passengers > 1 ? "s" : ""}
                          </p>

                          {ride.user && (
                            <>
                              <hr className="my-4 border-slate-600" />

                              <p className="font-bold">
                                {ride.user.name}
                              </p>

                              <p>
                                📞 {ride.user.phone}
                              </p>
                            </>
                          )}

                        </div>

                        <button
                          type="button"
                          onClick={() => acceptRide(ride._id)}
                          disabled={actionLoading === ride._id}
                          className="mt-6 w-full rounded-xl bg-orange-500 p-3 font-bold hover:bg-orange-600 disabled:opacity-50"
                        >
                          {actionLoading === ride._id
                            ? "Accepting..."
                            : "Accept Ride"}
                        </button>

                      </div>
                    ))}

                  </div>
                )}

              </section>

              {/* ===================== */}
              {/* MY RIDES */}
              {/* ===================== */}

              <section>

                <h2 className="mb-6 text-3xl font-bold">
                  My Driver Rides
                </h2>

                {myRides.length === 0 ? (
                  <div className="rounded-2xl bg-slate-800 p-8 text-center">
                    You haven't accepted any rides yet.
                  </div>
                ) : (
                  <div className="space-y-7">

                    {myRides.map((ride) => (
                      <div
                        key={ride._id}
                        className="rounded-2xl bg-slate-800 p-6"
                      >

                        <div className="flex flex-col gap-6 md:flex-row md:justify-between">

                          <div className="flex-1">

                            <span
                              className={`inline-block rounded-full px-4 py-1 text-sm font-bold capitalize ${
                                ride.status === "completed"
                                  ? "bg-green-600"
                                  : ride.status === "ongoing"
                                  ? "bg-blue-600"
                                  : "bg-orange-500"
                              }`}
                            >
                              {ride.status}
                            </span>

                            <p className="mt-6 text-sm text-gray-400">
                              PICKUP
                            </p>

                            <p className="text-xl font-bold">
                              {ride.pickup}
                            </p>

                            <p className="my-3 text-orange-400">
                              ↓
                            </p>

                            <p className="text-sm text-gray-400">
                              DESTINATION
                            </p>

                            <p className="text-xl font-bold">
                              {ride.destination}
                            </p>

                          </div>

                          <div className="w-full md:w-80">

                            <div className="rounded-xl bg-slate-700 p-5">

                              <p>
                                🚘 {ride.vehicle}
                              </p>

                              <p className="mt-2">
                                👥 {ride.passengers} passenger
                                {ride.passengers > 1 ? "s" : ""}
                              </p>

                              <p className="mt-3 text-3xl font-bold text-orange-400">
                                ₹{ride.fare}
                              </p>

                              {ride.user && (
                                <>
                                  <hr className="my-4 border-slate-600" />

                                  <p className="font-bold">
                                    {ride.user.name}
                                  </p>

                                  <p>
                                    📞 {ride.user.phone}
                                  </p>
                                </>
                              )}

                            </div>

                            {/* ACCEPTED */}

                            {ride.status === "accepted" && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateStatus(
                                    ride._id,
                                    "ongoing"
                                  )
                                }
                                disabled={
                                  actionLoading === ride._id
                                }
                                className="mt-4 w-full rounded-xl bg-blue-600 p-4 font-bold hover:bg-blue-700 disabled:opacity-50"
                              >
                                {actionLoading === ride._id
                                  ? "Starting Ride..."
                                  : "Start Ride"}
                              </button>
                            )}

                            {/* ONGOING */}

                            {ride.status === "ongoing" && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateStatus(
                                    ride._id,
                                    "completed"
                                  )
                                }
                                disabled={
                                  actionLoading === ride._id
                                }
                                className="mt-4 w-full rounded-xl bg-green-600 p-4 font-bold hover:bg-green-700 disabled:opacity-50"
                              >
                                {actionLoading === ride._id
                                  ? "Completing..."
                                  : "Complete Ride"}
                              </button>
                            )}

                            {/* COMPLETED */}

                            {ride.status === "completed" && (
                              <div className="mt-4 rounded-xl bg-green-900 p-4 text-center font-bold text-green-200">
                                ✅ Ride Completed
                              </div>
                            )}

                          </div>

                        </div>

                        {/* LIVE GPS */}

                        {(ride.status === "accepted" ||
                          ride.status === "ongoing") && (
                          <div className="mt-6">

                            <LiveDriverTracking
                              rideId={ride._id}
                            />

                          </div>
                        )}

                      </div>
                    ))}

                  </div>
                )}

              </section>
            </>
          )}

        </div>
      </main>
    </>
  );
}