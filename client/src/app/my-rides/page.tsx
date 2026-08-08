"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "../../components/Navbar/Navbar";
import LivePassengerTracking from "../../components/LiveTracking/LivePassengerTracking";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type Driver = {
  _id?: string;
  name?: string;
  phone?: string;
  email?: string;
};

type Ride = {
  _id: string;
  pickup: string;
  destination: string;
  pickupCoordinates?: Coordinates;
  destinationCoordinates?: Coordinates;
  distanceKm?: number;
  durationMinutes?: number;
  vehicle: string;
  passengers: number;
  fare: number;
  status: string;
  driver?: Driver | null;
  createdAt: string;
};

type Payment = {
  _id: string;
  ride: string;
  amount: number;
  method: string;
  status: string;
  transactionId?: string;
  paidAt?: string;
};

export default function MyRidesPage() {
  const router = useRouter();

  const [rides, setRides] = useState<Ride[]>([]);
  const [payments, setPayments] = useState<Record<string, Payment | null>>({});

  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState<Record<string, string>>({});

  const logoutAndRedirect = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  };

  const fetchPaymentForRide = async (
    rideId: string,
    token: string
  ) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/payments/ride/${rideId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();

      return data.payment || null;
    } catch {
      return null;
    }
  };

  const loadRides = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      logoutAndRedirect();
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/rides/my-rides`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        logoutAndRedirect();
        return;
      }

      if (!response.ok) {
        setError(data.message || "Unable to load your rides.");
        return;
      }

      const loadedRides: Ride[] = data.rides || [];

      setRides(loadedRides);

      const paymentResults = await Promise.all(
        loadedRides.map(async (ride) => {
          const payment = await fetchPaymentForRide(
            ride._id,
            token
          );

          return {
            rideId: ride._id,
            payment,
          };
        })
      );

      const paymentMap: Record<string, Payment | null> = {};

      paymentResults.forEach(({ rideId, payment }) => {
        paymentMap[rideId] = payment;
      });

      setPayments(paymentMap);
    } catch (error) {
      console.error("Fetch rides error:", error);

      setError("Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRides();
  }, []);

  const payForRide = async (rideId: string) => {
    const token = localStorage.getItem("token");

    if (!token) {
      logoutAndRedirect();
      return;
    }

    const method =
      paymentMethod[rideId] || "UPI";

    try {
      setPaymentLoading(rideId);
      setError("");
      setMessage("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/payments/ride/${rideId}/pay`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            method,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        logoutAndRedirect();
        return;
      }

      if (!response.ok) {
        setError(
          data.message || "Unable to process payment."
        );
        return;
      }

      setPayments((current) => ({
        ...current,
        [rideId]: data.payment,
      }));

      setMessage("✅ Payment completed successfully.");
    } catch (error) {
      console.error("Payment error:", error);

      setError("Unable to connect to payment service.");
    } finally {
      setPaymentLoading("");
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-950 px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">

          <div className="mb-10">
            <h1 className="text-4xl font-bold">
              🚕 My Rides
            </h1>

            <p className="mt-2 text-gray-400">
              View your bookings, track rides and manage payments.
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
              Loading your rides...
            </div>
          ) : rides.length === 0 ? (
            <div className="rounded-2xl bg-slate-800 p-10 text-center">

              <h2 className="text-2xl font-bold">
                No rides yet
              </h2>

              <p className="mt-2 text-gray-400">
                You haven't booked a ride yet.
              </p>

              <button
                type="button"
                onClick={() =>
                  router.push("/book-ride")
                }
                className="mt-6 rounded-xl bg-orange-500 px-6 py-3 font-bold hover:bg-orange-600"
              >
                Book Ride
              </button>

            </div>
          ) : (
            <div className="space-y-8">

              {rides.map((ride) => {
                const payment =
                  payments[ride._id];

                const isPaid =
                  payment?.status === "paid";

                return (
                  <div
                    key={ride._id}
                    className="rounded-2xl bg-slate-800 p-6 shadow-lg"
                  >

                    <div className="flex flex-col justify-between gap-6 md:flex-row">

                      <div className="flex-1">

                        <span
                          className={`inline-block rounded-full px-4 py-1 text-sm font-bold capitalize ${
                            ride.status === "completed"
                              ? "bg-green-600"
                              : ride.status === "ongoing"
                              ? "bg-blue-600"
                              : ride.status === "accepted"
                              ? "bg-orange-500"
                              : "bg-yellow-500 text-black"
                          }`}
                        >
                          {ride.status}
                        </span>

                        <div className="mt-5">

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

                        </div>

                      </div>

                      <div className="w-full rounded-xl bg-slate-700 p-5 md:w-80">

                        <p>
                          🚘 {ride.vehicle}
                        </p>

                        <p className="mt-2">
                          👥 {ride.passengers} passenger
                          {ride.passengers > 1 ? "s" : ""}
                        </p>

                        {ride.distanceKm !== undefined && (
                          <p className="mt-2">
                            📏 {ride.distanceKm} km
                          </p>
                        )}

                        {ride.durationMinutes !== undefined && (
                          <p className="mt-2">
                            ⏱️ {ride.durationMinutes} min
                          </p>
                        )}

                        <p className="mt-4 text-3xl font-bold text-orange-400">
                          ₹{ride.fare}
                        </p>

                        {ride.driver && (
                          <>
                            <hr className="my-4 border-slate-600" />

                            <p className="text-sm text-gray-400">
                              DRIVER
                            </p>

                            <p className="mt-1 font-bold">
                              {ride.driver.name ||
                                "Assigned Driver"}
                            </p>

                            {ride.driver.phone && (
                              <p className="mt-1 text-sm">
                                📞 {ride.driver.phone}
                              </p>
                            )}
                          </>
                        )}

                      </div>

                    </div>

                    <div className="mt-5 border-t border-slate-700 pt-4">

                      <p className="text-sm text-gray-400">
                        Booked{" "}
                        {new Date(
                          ride.createdAt
                        ).toLocaleString()}
                      </p>

                    </div>

                    {(ride.status === "accepted" ||
                      ride.status === "ongoing") && (
                      <LivePassengerTracking
                        rideId={ride._id}
                        currentStatus={ride.status}
                        pickupCoordinates={
                          ride.pickupCoordinates || null
                        }
                        destinationCoordinates={
                          ride.destinationCoordinates || null
                        }
                      />
                    )}

                    {/* PAYMENT */}

                    {ride.status === "completed" && (
                      <div className="mt-6 rounded-2xl bg-slate-900 p-6">

                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                          <div>
                            <h3 className="text-xl font-bold">
                              💳 Ride Payment
                            </h3>

                            <p className="mt-1 text-sm text-gray-400">
                              Fare amount: ₹{ride.fare}
                            </p>
                          </div>

                          <span
                            className={`w-fit rounded-full px-4 py-2 text-sm font-bold ${
                              isPaid
                                ? "bg-green-600"
                                : "bg-yellow-500 text-black"
                            }`}
                          >
                            {isPaid
                              ? "PAID"
                              : "PAYMENT DUE"}
                          </span>

                        </div>

                        {!isPaid ? (
                          <>
                            <div className="mt-5">

                              <label className="mb-2 block font-semibold">
                                Payment Method
                              </label>

                              <select
                                value={
                                  paymentMethod[ride._id] ||
                                  "UPI"
                                }
                                onChange={(e) =>
                                  setPaymentMethod(
                                    (current) => ({
                                      ...current,
                                      [ride._id]:
                                        e.target.value,
                                    })
                                  )
                                }
                                className="w-full rounded-xl bg-white p-3 text-black"
                              >
                                <option value="UPI">
                                  UPI
                                </option>

                                <option value="Card">
                                  Card
                                </option>

                                <option value="Cash">
                                  Cash
                                </option>

                                <option value="Wallet">
                                  Wallet
                                </option>
                              </select>

                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                payForRide(ride._id)
                              }
                              disabled={
                                paymentLoading ===
                                ride._id
                              }
                              className="mt-5 w-full rounded-xl bg-green-600 p-4 text-lg font-bold hover:bg-green-700 disabled:opacity-50"
                            >
                              {paymentLoading ===
                              ride._id
                                ? "Processing Payment..."
                                : `Pay ₹${ride.fare}`}
                            </button>
                          </>
                        ) : (
                          <div className="mt-5 rounded-xl bg-green-900/40 p-5">

                            <p className="font-bold text-green-300">
                              ✅ Payment Successful
                            </p>

                            <p className="mt-2 text-sm text-gray-300">
                              Method: {payment?.method}
                            </p>

                            {payment?.transactionId && (
                              <p className="mt-1 text-sm text-gray-300">
                                Transaction ID:{" "}
                                {payment.transactionId}
                              </p>
                            )}

                            {payment?.paidAt && (
                              <p className="mt-1 text-sm text-gray-300">
                                Paid on:{" "}
                                {new Date(
                                  payment.paidAt
                                ).toLocaleString()}
                              </p>
                            )}

                          </div>
                        )}

                      </div>
                    )}

                  </div>
                );
              })}

            </div>
          )}

        </div>
      </main>
    </>
  );
}