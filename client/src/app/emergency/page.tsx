"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar/Navbar";

export default function EmergencyPage() {
  const router = useRouter();

  const [message, setMessage] =
    useState(
      "Emergency assistance required"
    );

  const [status, setStatus] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const sendSOS = () => {
    const token =
      localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!navigator.geolocation) {
      setStatus(
        "❌ Location is not supported on this device."
      );
      return;
    }

    setLoading(true);
    setStatus(
      "📍 Getting your location..."
    );

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/emergency`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body: JSON.stringify({
                latitude:
                  position.coords.latitude,

                longitude:
                  position.coords.longitude,

                message,
              }),
            }
          );

          const data =
            await response.json();

          if (!response.ok) {
            setStatus(
              data.message ||
                "Unable to send SOS."
            );

            return;
          }

          setStatus(
            "🚨 SOS sent successfully. Your location has been recorded."
          );
        } catch (error) {
          console.error(
            "SOS Error:",
            error
          );

          setStatus(
            "❌ Unable to connect to backend."
          );
        } finally {
          setLoading(false);
        }
      },

      (error) => {
        console.error(
          "Location Error:",
          error.code,
          error.message
        );

        setLoading(false);

        if (error.code === 1) {
          setStatus(
            "❌ Location permission denied."
          );
        } else if (
          error.code === 2
        ) {
          setStatus(
            "❌ Location unavailable."
          );
        } else {
          setStatus(
            "❌ Unable to get your location."
          );
        }
      },

      {
        enableHighAccuracy: false,
        timeout: 20000,
        maximumAge: 5000,
      }
    );
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-950 px-4 py-14 text-white">

        <div className="mx-auto max-w-3xl">

          <div className="mb-10 text-center">

            <h1 className="text-4xl font-bold text-red-500">
              🚨 Emergency SOS
            </h1>

            <p className="mt-3 text-gray-300">
              Send your current location to the Kumbh Connect emergency system.
            </p>

          </div>

          <div className="rounded-2xl bg-slate-800 p-8 shadow-xl">

            <div className="mb-6">

              <label className="mb-2 block font-semibold">
                Emergency Message
              </label>

              <textarea
                value={message}
                onChange={(e) =>
                  setMessage(
                    e.target.value
                  )
                }
                rows={4}
                className="w-full rounded-xl bg-white p-4 text-black"
                placeholder="Describe the emergency..."
              />

            </div>

            <div className="mb-6 rounded-xl bg-red-950/60 p-5">

              <h2 className="font-bold text-red-300">
                What happens when you press SOS?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-300">
                Your current GPS coordinates and emergency message
                will be securely sent to the backend and stored for
                emergency monitoring.
              </p>

            </div>

            {status && (
              <div className="mb-5 rounded-xl bg-slate-700 p-4 text-center font-semibold">
                {status}
              </div>
            )}

            <button
              type="button"
              onClick={sendSOS}
              disabled={loading}
              className="w-full rounded-2xl bg-red-600 p-5 text-2xl font-bold hover:bg-red-700 disabled:opacity-50"
            >
              {loading
                ? "Sending SOS..."
                : "🚨 SEND SOS"}
            </button>

          </div>

        </div>

      </main>
    </>
  );
}