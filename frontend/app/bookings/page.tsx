"use client";

import BookingDashboard from "@/components/BookingDashboard";
import RequireUser from "@/components/RequireUser";

export default function BookingPage() {
  return (
    <RequireUser>
      <BookingDashboard />
    </RequireUser>
  );
}
