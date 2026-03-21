
import type { Request, Response } from "express";
import { db } from "../db";
import { bookings } from "../db/schema";
import { and, lt, gt, sql, count } from "drizzle-orm";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import type { Booking } from "../db/schema"; 


export const createBooking = async (req: Request, res: Response) => {
  try {
    const { startTime, endTime } = req.body;
    const userId = req.user?.id;

    if (!userId || !startTime || !endTime) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Date string into date object
    const start = new Date(startTime);
    const end = new Date(endTime);

    //check if the time slot is already booked
    const existingBookings = await db.select().from(bookings).where(
      and(
        lt(bookings.startTime, end),
        gt(bookings.endTime, start)
      )
    );

    if (existingBookings.length > 0) {
      return res.status(400).json({
        error: "This time slot is already booked!",
        conflicts: existingBookings
      });
    }


 const bookingDate = start.toISOString().split('T')[0]; 


const userDailyBookings = await db.select().from(bookings).where(
  and(
    eq(bookings.userId, userId),

    sql`DATE(${bookings.startTime}) = ${bookingDate}`
  )
);

if (userDailyBookings.length >= 3) {
  return res.status(400).json({ error: "You have reached the daily limit of 3 bookings." });
}
    const newBooking = await db.insert(bookings).values({
      id: nanoid(10),
      userId: userId,
      startTime: start,
      endTime: end,
    }).returning();

    res.status(201).json(newBooking[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error occurred while creating booking" });
  }
};

export const getAllBookings = async (req: Request, res: Response) => {
  try {
    const allBookings = await db.select().from(bookings);
    res.json(allBookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error occurred while fetching booking list" });
  }
};

export const deleteBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;
    if (!id || typeof id !== 'string') {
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

    //checking permission only admin and owner and user who own the booking
    const canDelete =
      userRole === "admin" ||
      userRole === "owner" ||
      booking.userId === userId;

    if (!canDelete) {
      return res.status(403).json({ error: "You don't have permission to delete this booking" });
    }

    await db.delete(bookings).where(eq(bookings.id, id));
    res.json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error occurred while deleting booking" });
  }
};






export const getBookingSummary = async (req: Request, res: Response) => {
  try {
    const userRole = req.user?.role;

   
    if (userRole !== "admin" && userRole !== "owner") {
      return res.status(403).json({ error: "Only admins and owners can view summary data" });
    }

    
    const summary = await db
      .select({
        userId: bookings.userId,

        totalBookings: count(bookings.id),
      })
      .from(bookings)
      .groupBy(bookings.userId);

    res.json(summary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error occurred while fetching booking summary" });
  }
};




export const getBookingsGroupedByUser = async (req: Request, res: Response) => {
  try {
    const allBookings: Booking[] = await db.select().from(bookings);
    

    const grouped = allBookings.reduce<Record<string, Booking[]>>((acc, booking) => {
      const { userId } = booking;
      if (!acc[userId]) acc[userId] = [];
      acc[userId].push(booking);
      return acc;
    }, {});

    res.json(grouped);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to group bookings" });
  }
};