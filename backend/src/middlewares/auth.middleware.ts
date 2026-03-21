
import type { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { users } from "../db/schema";
import { eq } from "drizzle-orm";

export const authorize = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.headers["x-user-id"] as string;

    if (!userId) return res.status(401).json({ error: "User ID missing" });

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

  
    if (!user || !allowedRoles.includes(user.role)) {
      return res.status(403).json({ error: "Permission Denied" });
    }

    req.user = user; 
    next();
  };
};