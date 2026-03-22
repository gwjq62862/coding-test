"use client";

import {
  type ReactNode,
  useEffect,
} from "react";
import { useRouter } from "next/navigation";

import { useUser } from "@/hooks/useUser";

export default function RequireUser({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  if (!user) {
    return (
      <main className="p-6">
        Redirecting to login...
      </main>
    );
  }

  return <>{children}</>;
}
