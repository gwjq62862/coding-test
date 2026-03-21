
import type{ Request, Response } from "express";
import { db } from "../db";
import { users } from "../db/schema";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";

export const adminController = {

  createUser: async (req: Request, res: Response) => {
    try {
      const { name, role } = req.body;
      if (!name || !role) return res.status(400).json({ error: "Name and Role are required" });

      const newUser = await db.insert(users).values({
        id: nanoid(10), 
        name,
        role,
      }).returning();

      res.status(201).json(newUser[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create user" });
    }
  },


  getAllUsers: async (req: Request, res: Response) => {
    const allUsers = await db.select().from(users);
    res.json(allUsers);
  }
};