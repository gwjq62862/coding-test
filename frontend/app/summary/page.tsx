"use client";

import SummaryTable from "@/components/SummaryTable";
import RequireUser from "@/components/RequireUser";
import { useUser } from "@/hooks/useUser";

export default function SummaryPage() {
  const { user } = useUser();

  return (
    <RequireUser>
      {user?.role !== "admin" &&
      user?.role !== "owner" ? (
        <p className="p-6 text-red-500">
          Access denied - owner or admin only.
        </p>
      ) : (
        <main className="mx-auto max-w-3xl p-6">
          <SummaryTable />
        </main>
      )}
    </RequireUser>
  );
}
