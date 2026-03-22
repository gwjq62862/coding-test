"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import LoginPanel from "@/components/LoginPanel";
import { useUser } from "@/hooks/useUser";

export default function LoginPage() {
  const router = useRouter();
  const { user } = useUser();

  useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  if (user) {
    return (
      <main className="p-6">
        Redirecting...
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">
        Meeting Room Booking Login
      </h1>
      <p className="text-sm text-gray-600">
        Choose an existing user or create a new one
        to continue.
      </p>

      <LoginPanel />
    </main>
  );
}
