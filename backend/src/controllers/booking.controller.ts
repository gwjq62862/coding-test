import type { Request, Response } from "express";
import { and, count, eq, gt, lt, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "../db";
import { bookings } from "../db/schema";
import type { Booking } from "../db/schema";

const TIMEZONE_SUFFIX_REGEX = /(Z|[+-]\d{2}:\d{2})$/i;
const DEFAULT_TIMEZONE = "UTC";

function parseIsoDateTime(value: unknown): Date | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!TIMEZONE_SUFFIX_REGEX.test(trimmed)) {
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

function normalizeTimeZone(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  if (!normalized) {
    return null;
  }

  try {
    Intl.DateTimeFormat("en-US", { timeZone: normalized }).format(new Date());
    return normalized;
  } catch {
    return null;
  }
}

export const createBooking = async (req: Request, res: Response) => {
  try {
    const { startTime, endTime, timeZone } = req.body;
    const userId = req.user?.id;

    if (!userId || !startTime || !endTime) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const start = parseIsoDateTime(startTime);
    const end = parseIsoDateTime(endTime);

    if (!start || !end) {
      return res.status(400).json({
        error:
          "Invalid datetime format. Use ISO-8601 with timezone (e.g. 2026-03-22T12:00:00Z).",
      });
    }

    if (start >= end) {
      return res.status(400).json({
        error: "startTime must be before endTime",
      });
    }

    const clientTimeZone = normalizeTimeZone(timeZone);
    if (timeZone && !clientTimeZone) {
      return res.status(400).json({
        error: "Invalid IANA timezone. Example: Asia/Yangon or America/New_York.",
      });
    }

    const bookingTimeZone = clientTimeZone ?? DEFAULT_TIMEZONE;

    const existingBookings = await db.select().from(bookings).where(
      and(lt(bookings.startTime, end), gt(bookings.endTime, start))
    );

    if (existingBookings.length > 0) {
      return res.status(400).json({
        error: "This time slot is already booked!",
        conflicts: existingBookings,
      });
    }

    const userDailyBookings = await db.select().from(bookings).where(
      and(
        eq(bookings.userId, userId),
        sql`DATE(${bookings.startTime} AT TIME ZONE ${bookingTimeZone}) = DATE(${start} AT TIME ZONE ${bookingTimeZone})`
      )
    );

    if (userDailyBookings.length >= 3) {
      return res.status(400).json({
        error: `You have reached the daily limit of 3 bookings for ${bookingTimeZone}.`,
      });
    }

    const newBooking = await db
      .insert(bookings)
      .values({
        id: nanoid(10),
        userId,
        startTime: start,
        endTime: end,
      })
      .returning();

    return res.status(201).json(newBooking[0]);
  } catch (error) {
    console.error(error);
    const databaseError = error as { code?: string };
    if (databaseError.code === "22023") {
      return res.status(400).json({
        error: "Invalid timezone value provided.",
      });
    }

    return res
      .status(500)
      .json({ error: "Error occurred while creating booking" });
  }
};

export const getAllBookings = async (_req: Request, res: Response) => {
  try {
    const allBookings = await db.select().from(bookings);
    return res.json(allBookings);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Error occurred while fetching booking list" });
  }
};

export const deleteBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (!id || typeof id !== "string") {
      return res.status(400).json({ error: "Valid Booking ID is required" });
    }

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, id),
    });

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    const canDelete =
      userRole === "admin" ||
      userRole === "owner" ||
      booking.userId === userId;

    if (!canDelete) {
      return res
        .status(403)
        .json({ error: "You don't have permission to delete this booking" });
    }

    await db.delete(bookings).where(eq(bookings.id, id));
    return res.json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Error occurred while deleting booking" });
  }
};

export const getBookingSummary = async (req: Request, res: Response) => {
  try {
    const userRole = req.user?.role;

    if (userRole !== "admin" && userRole !== "owner") {
      return res
        .status(403)
        .json({ error: "Only admins and owners can view summary data" });
    }

    const summary = await db
      .select({
        userId: bookings.userId,
        totalBookings: count(bookings.id),
      })
      .from(bookings)
      .groupBy(bookings.userId);

    return res.json(summary);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Error occurred while fetching booking summary" });
  }
};

export const getBookingsGroupedByUser = async (
  _req: Request,
  res: Response
) => {
  try {
    const allBookings: Booking[] = await db.select().from(bookings);

    const grouped = allBookings.reduce<Record<string, Booking[]>>(
      (acc, booking) => {
        const { userId } = booking;
        if (!acc[userId]) acc[userId] = [];
        acc[userId].push(booking);
        return acc;
      },
      {}
    );

    return res.json(grouped);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to group bookings" });
  }
};
