"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import type { LatLngTuple } from "leaflet";

import Navbar from "../../components/Navbar/Navbar";

const MapComponent = dynamic(
  () => import("../../components/Map/MapComponent"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[450px] items-center justify-center rounded-2xl bg-slate-700">
        Loading map...
      </div>
    ),
  }
);

export default function BookRide() {
  const router = useRouter();

  const [pickup, setPickup] = useState("");
  const [destination, setDestination] =
    useState("");

  const [pickupCoords, setPickupCoords] =
    useState<LatLngTuple | null>(null);

  const [
    destinationCoords,
    setDestinationCoords,
  ] = useState<LatLngTuple | null>(null);

  const [route, setRoute] = useState<
    LatLngTuple[]
  >([]);

  const [distanceKm, setDistanceKm] =
    useState(0);

  const [durationMinutes, setDurationMinutes] =
    useState(0);

  const [vehicle, setVehicle] =
    useState("Auto");

  const [passengers, setPassengers] =
    useState(1);

  const [fare, setFare] =
    useState(80);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [routeLoading, setRouteLoading] =
    useState(false);

  const [checkingAuth, setCheckingAuth] =
    useState(true);

  // =====================================
  // AUTHENTICATION
  // =====================================

  useEffect(() => {
    const verifyUser = async () => {
      const token =
        localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          router.replace("/login");
          return;
        }

        setCheckingAuth(false);
      } catch (error) {
        console.error(
          "Authentication error:",
          error
        );

        setError(
          "Unable to connect to backend."
        );

        setCheckingAuth(false);
      }
    };

    verifyUser();
  }, [router]);

  // =====================================
  // FARE CALCULATION
  // =====================================

  const calculateFare = (
    type: string,
    distance: number
  ) => {
    let minimumFare = 80;
    let baseFare = 30;
    let perKm = 12;

    if (type === "Taxi") {
      minimumFare = 200;
      baseFare = 60;
      perKm = 18;
    }

    if (type === "Bus") {
      minimumFare = 40;
      baseFare = 15;
      perKm = 3;
    }

    if (type === "Electric Shuttle") {
      minimumFare = 120;
      baseFare = 40;
      perKm = 14;
    }

    const calculatedFare =
      baseFare + distance * perKm;

    return Math.round(
      Math.max(
        minimumFare,
        calculatedFare
      )
    );
  };

  const updateVehicle = (
    type: string
  ) => {
    setVehicle(type);

    if (distanceKm > 0) {
      setFare(
        calculateFare(
          type,
          distanceKm
        )
      );
      return;
    }

    if (type === "Auto") {
      setFare(80);
    } else if (type === "Taxi") {
      setFare(200);
    } else if (type === "Bus") {
      setFare(40);
    } else if (
      type === "Electric Shuttle"
    ) {
      setFare(120);
    }
  };

  // =====================================
  // GEOCODING
  // =====================================

  const findCoordinates = async (
    location: string
  ): Promise<LatLngTuple> => {
    const searchQuery =
      `${location}, Nashik, Maharashtra, India`;

    const url =
      "https://nominatim.openstreetmap.org/search" +
      `?format=json&limit=1&q=${encodeURIComponent(
        searchQuery
      )}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        "Location search failed"
      );
    }

    const data = await response.json();

    if (!data || data.length === 0) {
      throw new Error(
        `Location not found: ${location}`
      );
    }

    return [
      Number(data[0].lat),
      Number(data[0].lon),
    ];
  };

  // =====================================
  // FIND ROUTE
  // =====================================

  const findRoute = async () => {
    setError("");
    setMessage("");

    if (!pickup.trim()) {
      setError(
        "Please enter pickup location."
      );
      return;
    }

    if (!destination.trim()) {
      setError(
        "Please enter destination."
      );
      return;
    }

    try {
      setRouteLoading(true);

      const pickupLocation =
        await findCoordinates(pickup);

      const destinationLocation =
        await findCoordinates(
          destination
        );

      setPickupCoords(
        pickupLocation
      );

      setDestinationCoords(
        destinationLocation
      );

      const pickupLat =
        pickupLocation[0];

      const pickupLng =
        pickupLocation[1];

      const destinationLat =
        destinationLocation[0];

      const destinationLng =
        destinationLocation[1];

      const routeUrl =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${pickupLng},${pickupLat};` +
        `${destinationLng},${destinationLat}` +
        `?overview=full&geometries=geojson`;

      const routeResponse =
        await fetch(routeUrl);

      if (!routeResponse.ok) {
        throw new Error(
          "Unable to calculate route"
        );
      }

      const routeData =
        await routeResponse.json();

      if (
        !routeData.routes ||
        routeData.routes.length === 0
      ) {
        throw new Error(
          "No route found"
        );
      }

      const selectedRoute =
        routeData.routes[0];

      const coordinates:
        LatLngTuple[] =
        selectedRoute.geometry.coordinates.map(
          (
            point: [number, number]
          ) => [
            point[1],
            point[0],
          ]
        );

      const distance =
        selectedRoute.distance / 1000;

      const duration =
        selectedRoute.duration / 60;

      setRoute(coordinates);

      setDistanceKm(
        Number(distance.toFixed(2))
      );

      setDurationMinutes(
        Math.round(duration)
      );

      setFare(
        calculateFare(
          vehicle,
          distance
        )
      );
    } catch (error) {
      console.error(
        "Route error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to find route."
      );
    } finally {
      setRouteLoading(false);
    }
  };

  // =====================================
  // BOOK RIDE
  // =====================================

  const bookRide = async () => {
    setError("");
    setMessage("");

    if (
      !pickupCoords ||
      !destinationCoords ||
      route.length === 0
    ) {
      setError(
        "Please find the route before booking."
      );
      return;
    }

    if (
      passengers < 1 ||
      passengers > 10
    ) {
      setError(
        "Passengers must be between 1 and 10."
      );
      return;
    }

    const token =
      localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/rides`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            pickup,
            destination,
            vehicle,
            passengers,
            fare,

            pickupCoordinates: {
              latitude:
                pickupCoords[0],

              longitude:
                pickupCoords[1],
            },

            destinationCoordinates: {
              latitude:
                destinationCoords[0],

              longitude:
                destinationCoords[1],
            },

            distanceKm,

            durationMinutes,
          }),
        }
      );

      const data =
        await response.json();

      if (
        response.status === 401
      ) {
        localStorage.removeItem(
          "token"
        );

        localStorage.removeItem(
          "user"
        );

        router.push("/login");

        return;
      }

      if (!response.ok) {
        setError(
          data.message ||
            "Unable to book ride."
        );

        return;
      }

      setMessage(
        `✅ Your ${vehicle} has been booked successfully!`
      );
    } catch (error) {
      console.error(
        "Booking error:",
        error
      );

      setError(
        "Unable to connect to backend."
      );
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Checking authentication...
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-950 px-4 py-12 text-white">

        <div className="mx-auto max-w-6xl">

          <div className="mb-10 text-center">

            <h1 className="text-4xl font-bold text-orange-500">
              🚖 Book Your Ride
            </h1>

            <p className="mt-3 text-gray-300">
              Smart mobility for Nashik Kumbh Mela
            </p>

          </div>

          <div className="grid gap-8 lg:grid-cols-2">

            {/* LEFT SIDE */}

            <div className="rounded-2xl bg-slate-800 p-8 shadow-lg">

              <div className="mb-5">

                <label className="mb-2 block font-semibold">
                  Pickup Location
                </label>

                <input
                  type="text"
                  value={pickup}
                  onChange={(e) => {
                    setPickup(
                      e.target.value
                    );

                    setRoute([]);
                  }}
                  placeholder="Example: Nashik Road Railway Station"
                  className="w-full rounded-lg bg-white p-3 text-black"
                />

              </div>

              <div className="mb-5">

                <label className="mb-2 block font-semibold">
                  Destination
                </label>

                <input
                  type="text"
                  value={destination}
                  onChange={(e) => {
                    setDestination(
                      e.target.value
                    );

                    setRoute([]);
                  }}
                  placeholder="Example: Ramkund"
                  className="w-full rounded-lg bg-white p-3 text-black"
                />

              </div>

              <button
                type="button"
                onClick={findRoute}
                disabled={
                  routeLoading
                }
                className="mb-7 w-full rounded-xl bg-blue-600 p-3 font-bold hover:bg-blue-700 disabled:opacity-50"
              >
                {routeLoading
                  ? "Finding Route..."
                  : "🗺️ Find Route"}
              </button>

              <div className="mb-5">

                <label className="mb-2 block font-semibold">
                  Select Vehicle
                </label>

                <select
                  value={vehicle}
                  onChange={(e) =>
                    updateVehicle(
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg bg-white p-3 text-black"
                >
                  <option value="Auto">
                    Auto
                  </option>

                  <option value="Taxi">
                    Taxi
                  </option>

                  <option value="Bus">
                    Bus
                  </option>

                  <option value="Electric Shuttle">
                    Electric Shuttle
                  </option>
                </select>

              </div>

              <div className="mb-5">

                <label className="mb-2 block font-semibold">
                  Number of Passengers
                </label>

                <input
                  type="number"
                  min="1"
                  max="10"
                  value={passengers}
                  onChange={(e) =>
                    setPassengers(
                      Number(
                        e.target.value
                      )
                    )
                  }
                  className="w-full rounded-lg bg-white p-3 text-black"
                />

              </div>

              {distanceKm > 0 && (
                <div className="mb-6 grid grid-cols-2 gap-4">

                  <div className="rounded-xl bg-slate-700 p-4">

                    <p className="text-sm text-gray-400">
                      Distance
                    </p>

                    <p className="mt-1 text-xl font-bold">
                      {distanceKm} km
                    </p>

                  </div>

                  <div className="rounded-xl bg-slate-700 p-4">

                    <p className="text-sm text-gray-400">
                      Estimated Time
                    </p>

                    <p className="mt-1 text-xl font-bold">
                      {durationMinutes} min
                    </p>

                  </div>

                </div>
              )}

              <div className="rounded-xl bg-slate-700 p-5">

                <p className="text-gray-300">
                  Estimated Fare
                </p>

                <p className="mt-2 text-4xl font-bold text-orange-400">
                  ₹{fare}
                </p>

              </div>

              {error && (
                <div className="mt-6 rounded-lg bg-red-600 p-4 text-center font-semibold">
                  {error}
                </div>
              )}

              {message && (
                <div className="mt-6 rounded-lg bg-green-600 p-4 text-center font-semibold">
                  {message}
                </div>
              )}

              <button
                type="button"
                onClick={bookRide}
                disabled={loading}
                className="mt-7 w-full rounded-xl bg-orange-500 p-4 text-xl font-bold hover:bg-orange-600 disabled:opacity-50"
              >
                {loading
                  ? "Booking Ride..."
                  : "Book Now"}
              </button>

            </div>

            {/* RIGHT SIDE */}

            <div>

              <MapComponent
                pickup={
                  pickupCoords
                }
                destination={
                  destinationCoords
                }
                route={route}
              />

              <div className="mt-5 rounded-xl bg-slate-800 p-5">

                <h2 className="text-xl font-bold">
                  🗺️ Route Information
                </h2>

                {distanceKm === 0 ? (
                  <p className="mt-2 text-gray-400">
                    Enter pickup and destination, then click Find Route.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2 text-gray-300">

                    <p>
                      🟢 {pickup}
                    </p>

                    <p>
                      🔴 {destination}
                    </p>

                    <p>
                      📏 {distanceKm} km
                    </p>

                    <p>
                      ⏱️ Approximately{" "}
                      {durationMinutes} minutes
                    </p>

                  </div>
                )}

              </div>

            </div>

          </div>

        </div>

      </main>
    </>
  );
}