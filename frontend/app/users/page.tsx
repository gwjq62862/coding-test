"use client";

import UserTable from "@/components/UserTable";
import RequireUser from "@/components/RequireUser";
import { useUser } from "@/hooks/useUser";

export default function UsersPage() {
  const { user } = useUser();

  return (
    <RequireUser>
      {user?.role !== "admin" ? (
        <p className="p-6 text-red-500">
          Access denied - admin only.
        </p>
      ) : (
        <main className="mx-auto max-w-3xl p-6">
          <UserTable />
        </main>
      )}
    </RequireUser>
  );
}
