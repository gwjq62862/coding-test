import { User } from "@/types/user";
import { Booking } from "@/types/booking";

import {
    CreateBookingInput,
    CreateUserInput,
    UpdateUserRoleInput,
    BookingSummary,
} from "./types";

const BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api";

let currentUserId: string | null = null;

export function setCurrentUser(
    userId: string | null
) {
    currentUserId = userId;
}

async function request<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(currentUserId && {
                "x-user-id": currentUserId,
            }),
            ...options.headers,
        },
    });

if (!res.ok) {
  const contentType = res.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    const parsed = await res.json() as {
      error?: string;
      message?: string;
      conflicts?: unknown[];
    };

    // Throw the proper message
    throw new Error(parsed.error || parsed.message || `Request failed with status ${res.status}`);
  }

  throw new Error(`Request failed with status ${res.status}`);
}

    if (res.status === 204) {
        return undefined as T;
    }

    const contentType = res.headers.get(
        "content-type"
    );

    if (
        contentType &&
        contentType.includes("application/json")
    ) {
        return res.json();
    }

    return undefined as T;
}

//user api

export function getUsers(): Promise<User[]> {
    return request<User[]>("/admin/users");
}

export function getPublicUsers(): Promise<User[]> {
    return request<User[]>("/admin/users/public");
}

export function createUser(
    data: CreateUserInput
): Promise<User> {
    return request<User>("/admin/users", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function updateUserRole(
    id: string,
    data: UpdateUserRoleInput
): Promise<User> {
    return request<User>(`/admin/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify(data),
    });
}

export function deleteUser(
    id: string
): Promise<void> {
    return request<void>(`/admin/users/${id}`, {
        method: "DELETE",
    });
}

//booking api

export function getBookings(): Promise<Booking[]> {
    return request<Booking[]>("/bookings");
}

export function createBooking(
    data: CreateBookingInput
): Promise<Booking> {
    return request<Booking>("/bookings", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function deleteBooking(
    id: string
): Promise<void> {
    return request<void>(`/bookings/${id}`, {
        method: "DELETE",
    });
}

export function getSummary(): Promise<
    BookingSummary[]
> {
    return request<BookingSummary[]>(
        "/bookings/summary"
    );
}

export function getGroupedBookings(): Promise<
    Record<string, Booking[]>
> {
    return request<Record<string, Booking[]>>(
        "/bookings/grouped"
    );
}
