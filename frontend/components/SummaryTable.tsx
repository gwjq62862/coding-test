"use client";

import { useEffect, useState } from "react";

import {
  getSummary,
  getGroupedBookings,
} from "@/lib/api";

import { Booking } from "@/types/booking";
import { BookingSummary } from "@/lib/types";
import { useUser } from "@/hooks/useUser";

function getErrorMessage(
  error: unknown
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unexpected error";
}

export default function SummaryTable() {
  const localTimeZone =
    Intl.DateTimeFormat().resolvedOptions()
      .timeZone || "UTC";

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

  const [summary, setSummary] =
    useState<BookingSummary[]>([]);

  const [grouped, setGrouped] =
    useState<
      Record<string, Booking[]>
    >({});

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const { user, knownUsers } = useUser();

  async function loadData() {
    setLoading(true);
    setError(null);

    try {
      const [sum, grp] =
        await Promise.all([
          getSummary(),
          getGroupedBookings(),
        ]);

      setSummary(sum);
      setGrouped(grp);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [user?.id]);

  if (loading)
    return <p>Loading summary...</p>;

  if (error)
    return (
      <p className="text-red-500">
        {error}
      </p>
    );

  return (
    <div className="flex flex-col gap-6">
      {/* Summary */}

      <div className="border p-4 rounded">
        <h2 className="font-semibold mb-2">
          Booking Summary
        </h2>

        {summary.length === 0 && (
          <p className="text-sm text-gray-600">
            No summary data available.
          </p>
        )}

        {summary.map((s) => (
          <p key={s.userId}>
            {knownUsers.find(
              (u) => u.id === s.userId
            )?.name || s.userId}
            :{" "}
            <strong>
              {s.totalBookings}
            </strong>{" "}
            bookings
          </p>
        ))}
      </div>

      {/* Grouped */}

      <div className="border p-4 rounded">
        <h2 className="font-semibold mb-2">
          Grouped Bookings
        </h2>
        <p className="text-sm text-gray-600 mb-2">
          Display timezone:{" "}
          <strong>{localTimeZone}</strong>
        </p>

        {Object.keys(grouped).length ===
          0 && (
          <p className="text-sm text-gray-600">
            No grouped data available.
          </p>
        )}

        {Object.entries(
          grouped
        ).map(([userId, bookings]) => (
          <div
            key={userId}
            className="mb-4"
          >
            <h3 className="font-medium">
              User:{" "}
              {knownUsers.find(
                (u) => u.id === userId
              )?.name || userId}
            </h3>

            <div className="ml-4">
              {bookings.map((b) => (
                <p key={b.id}>
                  {dateTimeFormatter.format(
                    new Date(b.startTime)
                  )}{" "}
                  -{" "}
                  {dateTimeFormatter.format(
                    new Date(b.endTime)
                  )}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={loadData}
        className="w-fit rounded border px-3 py-2 text-sm"
      >
        Refresh Summary
      </button>
    </div>
  );
}
