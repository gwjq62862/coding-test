"use client";

import { useEffect, useState } from "react";
import {
  deleteBooking,
  getBookings,
} from "@/lib/api";
import { Booking } from "@/types/booking";
import { useUser } from "@/hooks/useUser";
import { canDeleteBooking } from "@/utils/permission";

function getErrorMessage(
  error: unknown
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unexpected error";
}

export default function BookingList({
  refreshToken = 0,
}: {
  refreshToken?: number;
}) {
  const localTimeZone =
    Intl.DateTimeFormat().resolvedOptions()
      .timeZone || "UTC";

 const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZoneName: 'short',
});
  const [bookings, setBookings] =
    useState<Booking[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<
    string | null
  >(null);

  const { user, knownUsers } = useUser();

  async function loadBookings() {
    setLoading(true);
    setError(null);

    try {
      const data = await getBookings();

      setBookings(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(
    id: string
  ) {
    try {
      await deleteBooking(id);
      await loadBookings();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
  if (user) loadBookings();
}, [refreshToken, user?.id]);

  if (loading)
    return <p>Loading bookings...</p>;

  if (error)
    return (
      <p className="text-red-500">
        {error}
      </p>
    );

  return (
    <div className="border p-4 rounded">
      <h2 className="font-semibold mb-2">
        Bookings
      </h2>
      <p className="text-sm text-gray-600 mb-2">
        Display timezone:{" "}
        <strong>{localTimeZone}</strong>
      </p>

      {bookings.length === 0 && (
        <p className="text-sm text-gray-600">
          No bookings found.
        </p>
      )}

      <div className="flex flex-col gap-2">
        {bookings.map((b) => {
          const canDelete =
            canDeleteBooking(
              user?.role,
              b.userId,
              user?.id
            );

          return (
            <div
              key={b.id}
              className="border p-2 rounded flex justify-between items-center"
            >
              <div>
                <p className="text-sm text-gray-600">
                  User:{" "}
                  {knownUsers.find(
                    (u) => u.id === b.userId
                  )?.name || b.userId}
                </p>

                <p>
                  {dateTimeFormatter.format(
                    new Date(b.startTime)
                  )}
                </p>

                <p>
                  {dateTimeFormatter.format(
                    new Date(b.endTime)
                  )}
                </p>
              </div>

              {canDelete && (
                <button
                  onClick={() =>
                    handleDelete(b.id)
                  }
                  className="bg-red-500 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
