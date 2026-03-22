import { Role } from "@/types/user";

export function canManageUsers(
  role?: Role
) {
  return role === "admin";
}

export function canViewSummary(
  role?: Role
) {
  return role === "admin" || role === "owner";
}

export function canDeleteBooking(
  role?: Role,
  bookingUserId?: string,
  currentUserId?: string
) {
  if (!role) return false;

  if (role === "admin" || role === "owner")
    return true;

  return bookingUserId === currentUserId;
}