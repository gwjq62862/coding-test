"use client";

import {
  type FormEvent,
  useState,
} from "react";
import { createBooking } from "@/lib/api";
import { useUser } from "@/hooks/useUser";

export default function BookingForm({
  onCreated,
}: {
  onCreated: () => void;
}) {
  const { user } = useUser();

  const [startTime, setStartTime] =
    useState("");

  const [endTime, setEndTime] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  async function handleSubmit(
    e: FormEvent
  ) {
    e.preventDefault();

    if (!user) {
      setError(
        "Please select a user first"
      );
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const start = new Date(startTime);
      const end = new Date(endTime);
      const timeZone =
        Intl.DateTimeFormat().resolvedOptions()
          .timeZone || "UTC";

      if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
      ) {
        throw new Error(
          "Please select valid start and end times"
        );
      }

      if (start >= end) {
        throw new Error(
          "End time must be later than start time"
        );
      }

      await createBooking({
        startTime:
          start.toISOString(),
        endTime: end.toISOString(),
        timeZone,
      });

      setStartTime("");
      setEndTime("");

      onCreated();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Booking failed");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 border p-4 rounded"
    >
      <h2 className="font-semibold">
        Create Booking
      </h2>
      <p className="text-sm text-gray-600">
        Times are created in your local timezone:{" "}
        <strong>
          {Intl.DateTimeFormat().resolvedOptions()
            .timeZone || "UTC"}
        </strong>
      </p>

      {!user && (
        <p className="text-yellow-500 text-sm">
          Select a user before creating
          booking
        </p>
      )}

      <input
        type="datetime-local"
        value={startTime}
        onChange={(e) =>
          setStartTime(e.target.value)
        }
        className="border p-2 rounded"
        required
        disabled={!user}
      />

      <input
        type="datetime-local"
        value={endTime}
        onChange={(e) =>
          setEndTime(e.target.value)
        }
        className="border p-2 rounded"
        required
        disabled={!user}
      />

      <button
        type="submit"
        disabled={loading || !user}
        className="bg-blue-500 text-white p-2 rounded disabled:opacity-50"
      >
        {loading
          ? "Creating..."
          : "Create Booking"}
      </button>

      {error && (
        <p className="text-red-500 text-sm">
          {error}
        </p>
      )}
    </form>
  );
}
