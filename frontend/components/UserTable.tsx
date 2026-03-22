"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  getUsers,
  createUser,
  deleteUser,
  updateUserRole,
} from "@/lib/api";

import { User, Role } from "@/types/user";
import { useUser } from "@/hooks/useUser";

function getErrorMessage(
  error: unknown
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unexpected error";
}

export default function UserTable() {
  const [users, setUsers] = useState<User[]>([]);

  const [name, setName] = useState("");

  const [role, setRole] =
    useState<Role>("user");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState<
    string | null
  >(null);

  const { user, selectUser, upsertKnownUsers } =
    useUser();

  const loadUsers = useCallback(
    async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await getUsers();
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

  async function handleCreate() {
    if (!name.trim()) return;

    try {
      setError(null);
      const created = await createUser({
        name: name.trim(),
        role,
      });

      setName("");
      setRole("user");
      upsertKnownUsers([created]);

      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(
    id: string
  ) {
    try {
      setError(null);
      await deleteUser(id);

      if (user?.id === id) {
        selectUser(null);
      }

      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleRoleChange(
    id: string,
    newRole: Role
  ) {
    try {
      setError(null);
      const updated =
        await updateUserRole(id, {
        role: newRole,
      });

      upsertKnownUsers([updated]);

      if (user?.id === id) {
        selectUser(updated);
      }

      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  if (loading)
    return <p>Loading users...</p>;

  return (
    <div className="border p-4 rounded flex flex-col gap-4">
      <h2 className="font-semibold text-lg">
        Manage Users
      </h2>

      {error && (
        <p className="text-sm text-red-500">
          {error}
        </p>
      )}

      {/* Create User */}

      <div className="flex gap-2">
        <input
          placeholder="User name"
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
          className="border p-2 rounded flex-1"
        />

        <select
          value={role}
          onChange={(e) =>
            setRole(
              e.target.value as Role
            )
          }
          className="border p-2 rounded"
        >
          <option className="text-black" value="user">
            user
          </option>
          <option className="text-black" value="owner">
            owner
          </option>
          <option className="text-black" value="admin">
            admin
          </option>
        </select>

        <button
          onClick={handleCreate}
          className="bg-blue-500 text-white px-4 rounded"
        >
          Create
        </button>
      </div>

      {/* User List */}

      <div className="flex flex-col gap-2">
        {users.map((u) => (
          <div
            key={u.id}
            className="border p-2 rounded flex justify-between items-center"
          >
            <div>
              {u.name} -{" "}
              <strong>
                {u.role}
              </strong>
            </div>

            <div className="flex gap-2">
              <select
                value={u.role}
                onChange={(e) =>
                  handleRoleChange(
                    u.id,
                    e.target
                      .value as Role
                  )
                }
                className="border p-1 rounded"
              >
                <option className="text-black" value="user">
                  user
                </option>
                <option className="text-black" value="owner">
                  owner
                </option>
                <option className="text-black" value="admin">
                  admin
                </option>
              </select>

              <button
                onClick={() =>
                  handleDelete(u.id)
                }
                className="bg-red-500 text-white px-3 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
