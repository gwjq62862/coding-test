import type { Request, Response } from "express";
import { db } from "../db";
import { bookings, users } from "../db/schema";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";

const VALID_ROLES = ["admin", "owner", "user"] as const;

export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, role } = req.body;

    if (!name || !role) {
      return res.status(400).json({
        error: "Name and role are required",
      });
    }

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        error: "Invalid role",
      });
    }

    const newUser = await db.insert(users).values({
      id: nanoid(10),
      name,
      role,
    }).returning();

    res.status(201).json(newUser[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to create user" });
  }
};

export const getUsersForLogin = async (req: Request, res: Response) => {
  try {
    const allUsers = await db.select().from(users);
    res.json(allUsers);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch users",
    });
  }
};

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const allUsers = await db.select().from(users);
    res.json(allUsers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

export const updateUserRole = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: "Valid User ID is required" });
    }

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const updatedUser = await db.update(users)
      .set({ role })
      .where(eq(users.id, id))
      .returning();

    if (updatedUser.length === 0) return res.status(404).json({ error: "User not found" });

    res.json(updatedUser[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to update user role" });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: "Valid User ID is required" });
    }

  // delete all bookings associated with the user
    await db.delete(bookings).where(eq(bookings.userId, id));
    
    const deletedUser = await db.delete(users)
      .where(eq(users.id, id))
      .returning();

    if (deletedUser.length === 0) return res.status(404).json({ error: "User not found" });

    res.json({ message: "User and their bookings deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete user" });
  }
};


