export interface ApiError {
  message: string;
}

export interface CreateBookingInput {
  startTime: string;
  endTime: string;
  timeZone?: string;
}

export interface CreateUserInput {
  name: string;
  role: "admin" | "owner" | "user";
}

export interface UpdateUserRoleInput {
  role: "admin" | "owner" | "user";
}

export interface BookingSummary {
  userId: string;
  totalBookings: number;
}

export type GroupedBookings = Record<string, unknown>;
