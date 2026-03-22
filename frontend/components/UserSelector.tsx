"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  createUser,
  getUsers,
} from "@/lib/api";
import { useUser } from "@/hooks/useUser";
import { Role } from "@/types/user";

function getErrorMessage(
  error: unknown
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unexpected error";
}

export default function UserSelector() {
  const {
    user,
    knownUsers,
    selectUser,
    upsertKnownUsers,
  } = useUser();

  const [name, setName] = useState("");
  const [role, setRole] =
    useState<Role>("user");
  const [loadingUsers, setLoadingUsers] =
    useState(false);
  const [creating, setCreating] =
    useState(false);
  const [error, setError] = useState<
    string | null
  >(null);

  const loadUsers = useCallback(
    async () => {
      setLoadingUsers(true);
      setError(null);

      try {
        const data = await getUsers();
        upsertKnownUsers(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoadingUsers(false);
      }
    },
    [upsertKnownUsers]
  );

  useEffect(() => {
    if (user?.role === "admin") {
      loadUsers();
    }
  }, [user?.id, user?.role, loadUsers]);

  async function handleCreate(
    e: FormEvent
  ) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setCreating(true);
    setError(null);

    try {
      const created = await createUser({
        name: name.trim(),
        role,
      });

      upsertKnownUsers([created]);
      selectUser(created);
      setName("");
      setRole("user");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="font-medium">
        Select User
      </label>

      <select
        className="border p-2 rounded"
        value={user?.id || ""}
        onChange={(e) => {
          if (!e.target.value) {
            selectUser(null);
            return;
          }

          const selected = knownUsers.find(
            (u) => u.id === e.target.value
          );

          if (selected)
            selectUser(selected);
        }}
      >
        <option className="text-black" value="">
          -- Select --
        </option>

        {knownUsers.map((u) => (
          <option
          className="text-black"
            key={u.id}
            value={u.id}
          >
            {u.name} ({u.role})
          </option>
        ))}
      </select>

      <div className="flex items-center gap-2 text-sm">
        <button
          type="button"
          className="rounded border px-2 py-1 disabled:opacity-50"
          disabled={
            loadingUsers ||
            user?.role !== "admin"
          }
          onClick={loadUsers}
        >
          {loadingUsers
            ? "Refreshing..."
            : "Refresh user list (admin)"}
        </button>

        {!user && knownUsers.length === 0 && (
          <span className="text-yellow-600">
            Create a user below to start
          </span>
        )}
      </div>

      {user && (
        <p className="text-sm text-gray-600">
          Current Role:{" "}
          <strong>
            {user.role}
          </strong>
        </p>
      )}

      <form
        onSubmit={handleCreate}
        className="mt-2 rounded border p-3"
      >
        <p className="mb-2 text-sm font-medium">
          Create And Select User
        </p>

        <div className="flex flex-col gap-2 md:flex-row">
          <input
            className="flex-1 rounded border p-2"
            placeholder="User name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
          />

          <select
            value={role}
            onChange={(e) =>
              setRole(
                e.target.value as Role
              )
            }
            className="rounded border p-2"
          >
            <option value="user">
              user
            </option>
            <option value="owner">
              owner
            </option>
            <option value="admin">
              admin
            </option>
          </select>

          <button
            type="submit"
            className="rounded bg-blue-500 px-4 py-2 text-white disabled:opacity-50"
            disabled={creating}
          >
            {creating
              ? "Creating..."
              : "Create & Select"}
          </button>
        </div>
      </form>

      {error && (
        <p className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
