"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  createUser,
  getPublicUsers,
} from "@/lib/api";
import { useUser } from "@/hooks/useUser";
import { Role, User } from "@/types/user";

function getErrorMessage(
  error: unknown
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unexpected error";
}

export default function LoginPanel() {
  const router = useRouter();
  const { selectUser, upsertKnownUsers } =
    useUser();

  const [users, setUsers] = useState<User[]>(
    []
  );
  const [selectedUserId, setSelectedUserId] =
    useState("");
  const [name, setName] = useState("");
  const [role, setRole] =
    useState<Role>("user");
  const [loading, setLoading] =
    useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<
    string | null
  >(null);

  const loadUsers = useCallback(
    async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await getPublicUsers();
        setUsers(data);
        upsertKnownUsers(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [upsertKnownUsers]
  );

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleCreate(
    e: FormEvent
  ) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const created = await createUser({
        name: name.trim(),
        role,
      });

      upsertKnownUsers([created]);
      selectUser(created);
      router.push("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function handleLogin() {
    const selected = users.find(
      (u) => u.id === selectedUserId
    );

    if (!selected) {
      setError("Please select a user");
      return;
    }

    setError(null);
    selectUser(selected);
    router.push("/");
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 rounded border p-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">
          Select Existing User
        </h2>

        {loading ? (
          <p>Loading users...</p>
        ) : (
          <>
            <select
              className="rounded border p-2 "
              value={selectedUserId}
              onChange={(e) =>
                setSelectedUserId(
                  e.target.value
                )
              }
            >
              <option  className="text-black"  value="">
                -- Select user --
              </option>

              {users.map((u) => (
                <option
                className="text-black"
                  key={u.id}
                  value={u.id}
                >
                  {u.name} ({u.role})
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                type="button"
                className="rounded bg-blue-500 px-4 py-2 text-white"
                onClick={handleLogin}
              >
                Login
              </button>

              <button
                type="button"
                className="rounded border px-4 py-2"
                onClick={loadUsers}
              >
                Refresh
              </button>
            </div>
          </>
        )}
      </section>

      <section className="flex flex-col gap-3 border-t pt-5">
        <h2 className="text-lg font-semibold">
          Create New User
        </h2>

        <form
          onSubmit={handleCreate}
          className="flex flex-col gap-2"
        >
          <input
            className="rounded border p-2"
            placeholder="Name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
          />

          <select
            className="rounded border p-2"
            value={role}
            onChange={(e) =>
              setRole(
                e.target.value as Role
              )
            }
          >
            <option className="text-black" value="user">
              user
            </option>
            <option  className="text-black" value="owner">
              owner
            </option>
            <option className="text-black" value="admin">
              admin
            </option>
          </select>

          <button
            type="submit"
            disabled={busy}
            className="rounded bg-green-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {busy
              ? "Creating..."
              : "Create and Login"}
          </button>
        </form>
      </section>

      {error && (
        <p className="text-red-500">{error}</p>
      )}
    </div>
  );
}
