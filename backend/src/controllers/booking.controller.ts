
import  type{ Request, Response } from "express";
import { db } from "../db";
import { bookings } from "../db/schema";
import { and, lt, gt } from "drizzle-orm";
import { nanoid } from "nanoid";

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