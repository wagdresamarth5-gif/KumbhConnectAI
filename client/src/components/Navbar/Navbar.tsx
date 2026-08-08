"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
};

export default function Navbar() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);

  // Check logged-in user
  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error("Unable to read user:", error);

        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);

    router.push("/login");
  };

  return (
    <nav className="flex items-center justify-between bg-blue-600 px-8 py-6 text-white">

      {/* Logo */}
      <Link href="/">
        <h1 className="text-3xl font-bold">
          🚕 Kumbh Connect AI
        </h1>
      </Link>

      {/* Navigation */}
      <div className="flex items-center gap-8 text-lg">

        <Link
          href="/"
          className="transition hover:text-gray-200"
        >
          Home
        </Link>

        <Link
          href="/book-ride"
          className="transition hover:text-gray-200"
        >
          Book Ride
        </Link>

        <Link
          href="/crowd-map"
          className="transition hover:text-gray-200"
        >
          Crowd Map
        </Link>

        <Link
          href="/emergency"
          className="transition hover:text-gray-200"
        >
          Emergency
        </Link>

        {/* Logged-out navigation */}
        {!user ? (
          <>
            <Link
              href="/login"
              className="rounded-lg border border-white px-4 py-2 transition hover:bg-white hover:text-blue-600"
            >
              Login
            </Link>

            <Link
              href="/signup"
              className="rounded-lg bg-white px-4 py-2 font-semibold text-blue-600 transition hover:bg-gray-100"
            >
              Sign Up
            </Link>
          </>
        ) : (
          <>
            {/* Logged-in navigation */}

            <Link
              href="/my-rides"
              className="transition hover:text-gray-200"
            >
              My Rides
            </Link>

            <span className="font-medium">
              Hi, {user.name?.split(" ")[0]}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-red-500 px-4 py-2 font-semibold transition hover:bg-red-600"
            >
              Logout
            </button>
          </>
        )}

      </div>
    </nav>
  );
}