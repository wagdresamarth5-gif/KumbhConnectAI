"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar/Navbar";

type Stats = {
  totalUsers: number;
  totalDrivers: number;
  totalRides: number;
  pendingRides: number;
  acceptedRides: number;
  ongoingRides: number;
  completedRides: number;
  cancelledRides: number;
  activeEmergencies: number;
  successfulPayments: number;
  totalRevenue: number;
};

type Person = {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
};

type Ride = {
  _id: string;
  user?: Person;
  driver?: Person | null;
  pickup: string;
  destination: string;
  vehicle: string;
  fare: number;
  status: string;
};

type EmergencyAlert = {
  _id: string;
  user?: Person;
  latitude: number;
  longitude: number;
  message: string;
  status: string;
  createdAt: string;
};

type PaymentRide = {
  _id?: string;
  pickup?: string;
  destination?: string;
  vehicle?: string;
  fare?: number;
  status?: string;
};

type Payment = {
  _id: string;
  user?: Person;
  ride?: PaymentRide | null;
  amount: number;
  method: string;
  status: string;
  transactionId?: string | null;
  paidAt?: string | null;
  createdAt?: string;
};

type PaymentSummary = {
  totalPaid: number;
  totalPending: number;
  totalFailed: number;
  totalRefunded: number;
  totalRevenue: number;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [stats, setStats] = useState<Stats | null>(null);
  const [rides, setRides] = useState<Ride[]>([]);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [paymentSummary, setPaymentSummary] =
    useState<PaymentSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const logoutAndRedirect = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  };

  const loadData = async () => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      logoutAndRedirect();
      return;
    }

    try {
      setLoading(true);
      setError("");

      const user = JSON.parse(storedUser);

      if (user.role !== "admin") {
        setError("Admin access only.");
        setLoading(false);
        return;
      }

      const [
        statsResponse,
        ridesResponse,
        emergencyResponse,
        paymentsResponse,
        paymentSummaryResponse,
      ] = await Promise.all([
        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/stats`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),

        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/rides/recent`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),

        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/emergencies`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),

        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/payments/recent`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),

        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/payments/summary`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ),
      ]);

      const responses = [
        statsResponse,
        ridesResponse,
        emergencyResponse,
        paymentsResponse,
        paymentSummaryResponse,
      ];

      if (
        responses.some(
          (response) =>
            response.status === 401 || response.status === 403
        )
      ) {
        logoutAndRedirect();
        return;
      }

      const [
        statsData,
        ridesData,
        emergencyData,
        paymentsData,
        paymentSummaryData,
      ] = await Promise.all([
        statsResponse.json(),
        ridesResponse.json(),
        emergencyResponse.json(),
        paymentsResponse.json(),
        paymentSummaryResponse.json(),
      ]);

      if (!statsResponse.ok) {
        throw new Error(
          statsData.message || "Unable to load admin stats"
        );
      }

      if (!ridesResponse.ok) {
        throw new Error(
          ridesData.message || "Unable to load rides"
        );
      }

      if (!emergencyResponse.ok) {
        throw new Error(
          emergencyData.message || "Unable to load emergencies"
        );
      }

      if (!paymentsResponse.ok) {
        throw new Error(
          paymentsData.message || "Unable to load payments"
        );
      }

      if (!paymentSummaryResponse.ok) {
        throw new Error(
          paymentSummaryData.message ||
            "Unable to load payment summary"
        );
      }

      setStats(statsData.stats);
      setRides(ridesData.rides || []);
      setAlerts(emergencyData.alerts || []);
      setPayments(paymentsData.payments || []);
      setPaymentSummary(paymentSummaryData.summary || null);
    } catch (error) {
      console.error("Admin dashboard error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load admin dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resolveEmergency = async (id: string) => {
    const token = localStorage.getItem("token");

    if (!token) {
      logoutAndRedirect();
      return;
    }

    try {
      setActionLoading(id);
      setError("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/emergencies/${id}/resolve`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message || "Unable to resolve emergency"
        );
        return;
      }

      setAlerts((current) =>
        current.map((alert) =>
          alert._id === id
            ? {
                ...alert,
                status: "resolved",
              }
            : alert
        )
      );

      if (stats) {
        setStats({
          ...stats,
          activeEmergencies: Math.max(
            0,
            stats.activeEmergencies - 1
          ),
        });
      }
    } catch (error) {
      console.error("Resolve emergency error:", error);

      setError("Unable to connect to backend.");
    } finally {
      setActionLoading("");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading admin dashboard...
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-950 px-4 py-12 text-white">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10">
            <h1 className="text-4xl font-bold">
              🛡️ Admin Dashboard
            </h1>

            <p className="mt-2 text-gray-400">
              Monitor rides, payments, users and emergency incidents.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl bg-red-600 p-4 text-center font-semibold">
              {error}
            </div>
          )}

          {stats && (
            <div className="mb-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">

              <StatCard
                title="Users"
                value={stats.totalUsers}
                icon="👤"
              />

              <StatCard
                title="Drivers"
                value={stats.totalDrivers}
                icon="🚖"
              />

              <StatCard
                title="Total Rides"
                value={stats.totalRides}
                icon="🚕"
              />

              <StatCard
                title="Completed"
                value={stats.completedRides}
                icon="🏁"
              />

              <StatCard
                title="Active SOS"
                value={stats.activeEmergencies}
                icon="🚨"
              />

              <StatCard
                title="Payments"
                value={stats.successfulPayments}
                icon="💳"
              />

            </div>
          )}

          {/* PAYMENT SUMMARY */}

          <section className="mb-14">

            <div className="mb-6">
              <h2 className="text-3xl font-bold text-green-400">
                💰 Payments & Revenue
              </h2>

              <p className="mt-2 text-gray-400">
                Monitor successful ride payments and platform revenue.
              </p>
            </div>

            {paymentSummary && (
              <div className="mb-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">

                <div className="rounded-2xl bg-green-900/40 p-6">
                  <p className="text-sm text-green-300">
                    Total Revenue
                  </p>

                  <p className="mt-3 text-4xl font-bold text-green-400">
                    ₹{paymentSummary.totalRevenue}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-800 p-6">
                  <p className="text-sm text-gray-400">
                    Paid
                  </p>

                  <p className="mt-3 text-4xl font-bold">
                    {paymentSummary.totalPaid}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-800 p-6">
                  <p className="text-sm text-gray-400">
                    Pending
                  </p>

                  <p className="mt-3 text-4xl font-bold text-yellow-400">
                    {paymentSummary.totalPending}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-800 p-6">
                  <p className="text-sm text-gray-400">
                    Failed
                  </p>

                  <p className="mt-3 text-4xl font-bold text-red-400">
                    {paymentSummary.totalFailed}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-800 p-6">
                  <p className="text-sm text-gray-400">
                    Refunded
                  </p>

                  <p className="mt-3 text-4xl font-bold text-blue-400">
                    {paymentSummary.totalRefunded}
                  </p>
                </div>

              </div>
            )}

            {payments.length === 0 ? (
              <div className="rounded-2xl bg-slate-800 p-8 text-center text-gray-300">
                No successful payments yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl bg-slate-800">

                <table className="w-full min-w-[1100px] text-left">

                  <thead className="bg-slate-700">
                    <tr>
                      <th className="p-4">Passenger</th>
                      <th className="p-4">Ride</th>
                      <th className="p-4">Method</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Transaction ID</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Paid At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((payment) => (
                      <tr
                        key={payment._id}
                        className="border-t border-slate-700"
                      >

                        <td className="p-4">
                          <p className="font-semibold">
                            {payment.user?.name || "Unknown"}
                          </p>

                          <p className="text-sm text-gray-400">
                            {payment.user?.email || ""}
                          </p>
                        </td>

                        <td className="p-4">
                          <p>
                            {payment.ride?.pickup || "Unknown"}
                          </p>

                          <p className="text-sm text-gray-400">
                            ↓ {payment.ride?.destination || "Unknown"}
                          </p>
                        </td>

                        <td className="p-4">
                          {payment.method}
                        </td>

                        <td className="p-4 text-xl font-bold text-green-400">
                          ₹{payment.amount}
                        </td>

                        <td className="p-4 text-sm">
                          {payment.transactionId || "-"}
                        </td>

                        <td className="p-4">
                          <span className="rounded-full bg-green-600 px-3 py-1 text-sm font-bold uppercase">
                            {payment.status}
                          </span>
                        </td>

                        <td className="p-4 text-sm text-gray-300">
                          {payment.paidAt
                            ? new Date(
                                payment.paidAt
                              ).toLocaleString()
                            : "-"}
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            )}

          </section>

          {/* EMERGENCY SECTION */}

          <section className="mb-14">

            <div className="mb-6">
              <h2 className="text-3xl font-bold text-red-400">
                🚨 Emergency Alerts
              </h2>

              <p className="mt-2 text-gray-400">
                Monitor and resolve active SOS incidents.
              </p>
            </div>

            {alerts.length === 0 ? (
              <div className="rounded-2xl bg-slate-800 p-8 text-center">
                No emergency alerts.
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">

                {alerts.map((alert) => (
                  <div
                    key={alert._id}
                    className={`rounded-2xl border p-6 ${
                      alert.status === "active"
                        ? "border-red-500 bg-red-950/40"
                        : "border-green-700 bg-slate-800"
                    }`}
                  >

                    <div className="flex items-start justify-between gap-4">

                      <div>
                        <h3 className="text-xl font-bold">
                          {alert.user?.name || "Unknown User"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-400">
                          {alert.user?.phone || "No phone"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${
                          alert.status === "active"
                            ? "bg-red-600"
                            : "bg-green-600"
                        }`}
                      >
                        {alert.status}
                      </span>

                    </div>

                    <div className="mt-5 rounded-xl bg-slate-900/70 p-4">

                      <p className="text-sm text-gray-400">
                        Emergency Message
                      </p>

                      <p className="mt-1 font-semibold">
                        {alert.message}
                      </p>

                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4">

                      <div className="rounded-xl bg-slate-900/70 p-4">
                        <p className="text-sm text-gray-400">
                          Latitude
                        </p>

                        <p className="mt-1 font-bold">
                          {alert.latitude.toFixed(6)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-900/70 p-4">
                        <p className="text-sm text-gray-400">
                          Longitude
                        </p>

                        <p className="mt-1 font-bold">
                          {alert.longitude.toFixed(6)}
                        </p>
                      </div>

                    </div>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">

                      <a
                        href={`https://www.openstreetmap.org/?mlat=${alert.latitude}&mlon=${alert.longitude}#map=17/${alert.latitude}/${alert.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-center font-bold hover:bg-blue-700"
                      >
                        🗺️ Open Location
                      </a>

                      {alert.status === "active" && (
                        <button
                          type="button"
                          onClick={() =>
                            resolveEmergency(alert._id)
                          }
                          disabled={
                            actionLoading === alert._id
                          }
                          className="flex-1 rounded-xl bg-green-600 px-4 py-3 font-bold hover:bg-green-700 disabled:opacity-50"
                        >
                          {actionLoading === alert._id
                            ? "Resolving..."
                            : "✅ Mark Resolved"}
                        </button>
                      )}

                    </div>

                    <p className="mt-4 text-xs text-gray-500">
                      Received{" "}
                      {new Date(
                        alert.createdAt
                      ).toLocaleString()}
                    </p>

                  </div>
                ))}

              </div>
            )}

          </section>

          {/* RIDES */}

          <section>

            <h2 className="mb-6 text-3xl font-bold">
              Recent Rides
            </h2>

            {rides.length === 0 ? (
              <div className="rounded-2xl bg-slate-800 p-8 text-center">
                No rides available.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl bg-slate-800">

                <table className="w-full min-w-[900px] text-left">

                  <thead className="bg-slate-700">
                    <tr>
                      <th className="p-4">Passenger</th>
                      <th className="p-4">Pickup</th>
                      <th className="p-4">Destination</th>
                      <th className="p-4">Vehicle</th>
                      <th className="p-4">Fare</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rides.map((ride) => (
                      <tr
                        key={ride._id}
                        className="border-t border-slate-700"
                      >

                        <td className="p-4">
                          {ride.user?.name || "Unknown"}
                        </td>

                        <td className="p-4">
                          {ride.pickup}
                        </td>

                        <td className="p-4">
                          {ride.destination}
                        </td>

                        <td className="p-4">
                          {ride.vehicle}
                        </td>

                        <td className="p-4 font-bold text-orange-400">
                          ₹{ride.fare}
                        </td>

                        <td className="p-4">
                          <span className="rounded-full bg-blue-600 px-3 py-1 text-sm font-bold capitalize">
                            {ride.status}
                          </span>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            )}

          </section>

        </div>
      </main>
    </>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-800 p-6 shadow-lg">

      <div className="flex items-center justify-between">

        <p className="text-gray-400">
          {title}
        </p>

        <span className="text-2xl">
          {icon}
        </span>

      </div>

      <p className="mt-4 text-4xl font-bold">
        {value}
      </p>

    </div>
  );
}