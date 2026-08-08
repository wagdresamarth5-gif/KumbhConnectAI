"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Navbar from "../../components/Navbar/Navbar";

type CrowdLocation = {
  _id: string;
  name: string;
  latitude: number;
  longitude: number;
  crowdLevel: "low" | "medium" | "high";
  peopleCount: number;
  description: string;
  updatedAt: string;
};

const CrowdMap = dynamic(
  () => import("../../components/CrowdMap/CrowdMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[520px] items-center justify-center rounded-2xl bg-slate-800 text-white">
        Loading crowd map...
      </div>
    ),
  }
);

export default function CrowdMapPage() {
  const [locations, setLocations] = useState<CrowdLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCrowdData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/crowd`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load crowd data"
          );
        }

        setLocations(data.locations || []);
      } catch (error) {
        console.error("Crowd map error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load crowd data"
        );
      } finally {
        setLoading(false);
      }
    };

    loadCrowdData();
  }, []);

  const stats = useMemo(() => {
    return {
      low: locations.filter(
        (location) => location.crowdLevel === "low"
      ).length,

      medium: locations.filter(
        (location) => location.crowdLevel === "medium"
      ).length,

      high: locations.filter(
        (location) => location.crowdLevel === "high"
      ).length,
    };
  }, [locations]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-950 px-4 py-12 text-white">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10">
            <h1 className="text-4xl font-bold text-orange-500">
              👥 Live Crowd Map
            </h1>

            <p className="mt-3 max-w-3xl text-gray-300">
              Monitor crowd intensity across important Nashik Kumbh
              locations and identify congested areas before travelling.
            </p>
          </div>

          <div className="mb-8 grid gap-4 sm:grid-cols-3">

            <div className="rounded-2xl bg-green-900/50 p-5">
              <p className="text-sm text-green-300">
                Low Crowd
              </p>

              <p className="mt-2 text-3xl font-bold">
                {stats.low}
              </p>
            </div>

            <div className="rounded-2xl bg-orange-900/50 p-5">
              <p className="text-sm text-orange-300">
                Medium Crowd
              </p>

              <p className="mt-2 text-3xl font-bold">
                {stats.medium}
              </p>
            </div>

            <div className="rounded-2xl bg-red-900/50 p-5">
              <p className="text-sm text-red-300">
                High Crowd
              </p>

              <p className="mt-2 text-3xl font-bold">
                {stats.high}
              </p>
            </div>

          </div>

          {error && (
            <div className="mb-6 rounded-xl bg-red-600 p-4 text-center font-semibold">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl bg-slate-800 p-10 text-center">
              Loading crowd data...
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">

              <div>
                <CrowdMap locations={locations} />
              </div>

              <div className="space-y-4">

                <div className="rounded-2xl bg-slate-800 p-5">
                  <h2 className="text-xl font-bold">
                    Crowd Legend
                  </h2>

                  <div className="mt-4 space-y-3 text-sm text-gray-300">

                    <div className="flex items-center gap-3">
                      <span className="h-4 w-4 rounded-full bg-green-500" />
                      Low crowd
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="h-4 w-4 rounded-full bg-orange-500" />
                      Medium crowd
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="h-4 w-4 rounded-full bg-red-500" />
                      High crowd
                    </div>

                  </div>
                </div>

                {locations.map((location) => (
                  <div
                    key={location._id}
                    className="rounded-2xl bg-slate-800 p-5"
                  >
                    <div className="flex items-center justify-between gap-4">

                      <div>
                        <h3 className="text-xl font-bold">
                          {location.name}
                        </h3>

                        <p className="mt-1 text-sm text-gray-400">
                          Approx. {location.peopleCount.toLocaleString()} people
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${
                          location.crowdLevel === "high"
                            ? "bg-red-600"
                            : location.crowdLevel === "medium"
                            ? "bg-orange-500"
                            : "bg-green-600"
                        }`}
                      >
                        {location.crowdLevel}
                      </span>

                    </div>

                    <p className="mt-4 text-sm leading-6 text-gray-300">
                      {location.description}
                    </p>

                    <p className="mt-3 text-xs text-gray-500">
                      Updated{" "}
                      {new Date(location.updatedAt).toLocaleString()}
                    </p>
                  </div>
                ))}

              </div>

            </div>
          )}

        </div>
      </main>
    </>
  );
}