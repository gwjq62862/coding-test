"use client";

import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";

import { useUser } from "@/hooks/useUser";

export default function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, selectUser } = useUser();

  if (pathname === "/login") {
    return null;
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
      <div className="flex gap-4">
        <Link href="/">
          Dashboard
        </Link>

        <Link href="/bookings">
          Bookings
        </Link>

        <Link href="/users">
          Users
        </Link>

        <Link href="/summary">
          Summary
        </Link>
      </div>

      <div className="flex items-center gap-3 text-sm">
        {user ? (
          <span>
            {user.name} ({user.role})
          </span>
        ) : (
          <span>No user selected</span>
        )}

        <button
          type="button"
          className="rounded border px-2 py-1"
          onClick={() => {
            selectUser(null);
            router.push("/login");
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
