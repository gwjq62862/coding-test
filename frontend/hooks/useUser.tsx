"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { User } from "@/types/user";
import { setCurrentUser } from "@/lib/api";

const STORAGE_KEY = "currentUser";
const KNOWN_USERS_KEY = "knownUsers";

type UserContextValue = {
  user: User | null;
  knownUsers: User[];
  selectUser: (selected: User | null) => void;
  upsertKnownUsers: (users: User[]) => void;
};

const UserContext = createContext<UserContextValue | null>(
  null
);

function parseStoredJson<T>(
  key: string,
  fallback: T
): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  const raw = localStorage.getItem(key);

  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function UserProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(
    () => {
      return parseStoredJson<User | null>(
        STORAGE_KEY,
        null
      );
    }
  );

  const [knownUsers, setKnownUsers] =
    useState<User[]>(() => {
      const storedUsers =
        parseStoredJson<User[]>(
          KNOWN_USERS_KEY,
          []
        );

      const storedUser =
        parseStoredJson<User | null>(
          STORAGE_KEY,
          null
        );

      if (
        storedUser &&
        !storedUsers.some(
          (u) => u.id === storedUser.id
        )
      ) {
        return [storedUser, ...storedUsers];
      }

      return storedUsers;
    });

  const upsertKnownUsers = useCallback(
    (users: User[]) => {
      if (users.length === 0) return;

      setKnownUsers((prev) => {
        const merged = new Map<
          string,
          User
        >();

        for (const known of prev) {
          merged.set(known.id, known);
        }

        for (const incoming of users) {
          merged.set(
            incoming.id,
            incoming
          );
        }

        return Array.from(
          merged.values()
        );
      });
    },
    []
  );

  const selectUser = useCallback(
    (selected: User | null) => {
      setUser(selected);

      if (selected) {
        upsertKnownUsers([selected]);
      }
    },
    [upsertKnownUsers]
  );

  setCurrentUser(user?.id ?? null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (!user) {
      localStorage.removeItem(
        STORAGE_KEY
      );
      return;
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(user)
    );
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    localStorage.setItem(
      KNOWN_USERS_KEY,
      JSON.stringify(knownUsers)
    );
  }, [knownUsers]);

  const contextValue =
    useMemo<UserContextValue>(
      () => ({
        user,
        knownUsers,
        selectUser,
        upsertKnownUsers,
      }),
      [
        user,
        knownUsers,
        selectUser,
        upsertKnownUsers,
      ]
    );

  return (
    <UserContext.Provider
      value={contextValue}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context =
    useContext(UserContext);

  if (!context) {
    throw new Error(
      "useUser must be used within UserProvider"
    );
  }

  return context;
}
