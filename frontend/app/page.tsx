"use client";

import Link from "next/link";

import RequireUser from "@/components/RequireUser";
import { useUser } from "@/hooks/useUser";

export default function DashboardPage() {
  const { user } = useUser();

  return (
    <RequireUser>
      <main className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
        <h1 className="text-3xl font-bold">
          Dashboard
        </h1>

        <div className="rounded border p-4">
          <p>
            Logged in as{" "}
            <strong>{user?.name}</strong>
          </p>
          <p>
            Role:{" "}
            <strong>{user?.role}</strong>
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <Link
            href="/bookings"
            className="rounded border p-4 hover:bg-gray-50 hover:text-black"
          >
            Booking Page
          </Link>

          <Link
            href="/users"
            className="rounded border p-4 hover:bg-gray-50 hover:text-black"
          >
            User Management
          </Link>

          <Link
            href="/summary"
            className="rounded border p-4 hover:bg-gray-50 hover:text-black"
          >
            Summary
          </Link>
        </div>
      </main>
    </RequireUser>
  );
}
