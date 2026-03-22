"use client";

import { useState } from "react";

import BookingForm from "@/components/BookingForm";
import BookingList from "@/components/BookingList";
import { useUser } from "@/hooks/useUser";

export default function BookingDashboard() {
  const { user } = useUser();

  const [refreshToken, setRefreshToken] =
    useState(0);

  function refreshBookings() {
    setRefreshToken((prev) => prev + 1);
  }

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">
        Booking Page
      </h1>

      <p className="text-sm text-gray-600">
        Current user:{" "}
        <strong>{user?.name}</strong> (
        {user?.role})
      </p>

      <BookingForm
        onCreated={refreshBookings}
      />

      <BookingList
        refreshToken={refreshToken}
      />
    </main>
  );
}
