
import { pgTable, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { type InferSelectModel, type InferInsertModel } from 'drizzle-orm';

//  Roles Definition
export const roleEnum = pgEnum("role", ["admin", "owner", "user"]);

// Users Table
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: roleEnum("role").default("user").notNull(),
});

//Bookings Table
export const bookings = pgTable("bookings", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),

  startTime: timestamp("start_time", { withTimezone: true, mode: 'date' }).notNull(),
  endTime: timestamp("end_time", { withTimezone: true, mode: 'date' }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

//types
export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;

export type Booking = InferSelectModel<typeof bookings>;
export type NewBooking = InferInsertModel<typeof bookings>;