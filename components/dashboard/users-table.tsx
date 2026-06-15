"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import ConfirmDialog from "@/components/dashboard/ui/confirm-dialog";
import DataTable from "@/components/dashboard/ui/data-table";

type UserTableItem = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
};

type UsersTableProps = {
  users: UserTableItem[];
  editBasePath: string;
  title: string;
  addHref: string;
  addLabel: string;
  toggleRoleLabel: "admin" | "teacher";
};

const PAGE_SIZE = 8;

type ConfirmAction = "activate" | "deactivate";

type ConfirmState = {
  action: ConfirmAction;
  userId: string;
  userName: string;
};

function confirmCopy(action: ConfirmAction, userName: string, roleLabel: string) {
  if (action === "activate") {
    return {
      title: `Activate ${roleLabel}`,
      message: `Activate ${userName}? This account will be able to sign in again.`,
      confirmLabel: "Activate",
    };
  }
  return {
    title: `Deactivate ${roleLabel}`,
    message: `Deactivate ${userName}? The account will remain in the system but cannot sign in.`,
    confirmLabel: "Deactivate",
  };
}

export default function UsersTable({
  users,
  editBasePath,
  title,
  addHref,
  addLabel,
  toggleRoleLabel,
}: UsersTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const filteredUsers = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return users;

    return users.filter(
      (user) => user.name.toLowerCase().includes(value) || user.email.toLowerCase().includes(value)
    );
  }, [search, users]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function toggleStatus(userId: string, nextState: boolean) {
    setPendingId(userId);
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextState }),
      });
      if (!response.ok) {
        return;
      }
      setConfirmState(null);
      router.refresh();
    } finally {
      setPendingId(null);
    }
  }

  async function handleConfirm() {
    if (!confirmState) return;
    await toggleStatus(confirmState.userId, confirmState.action === "activate");
  }

  const dialog = confirmState
    ? confirmCopy(confirmState.action, confirmState.userName, toggleRoleLabel)
    : null;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
      <ConfirmDialog
        open={confirmState !== null}
        title={dialog?.title ?? "Confirm action"}
        message={dialog?.message ?? ""}
        confirmLabel={dialog?.confirmLabel}
        loading={pendingId === confirmState?.userId}
        onCancel={() => {
          if (pendingId) return;
          setConfirmState(null);
        }}
        onConfirm={() => void handleConfirm()}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
        <Link
          href={addHref}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
        >
          {addLabel}
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search by name or email"
          className="min-h-10 w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {filteredUsers.length} result{filteredUsers.length === 1 ? "" : "s"}
        </p>
      </div>

      <DataTable
        headers={["Name", "Email", "Status", "Action"]}
        emptyText="No users found for this search."
        hasRows={pageUsers.length > 0}
      >
        {pageUsers.map((user) => (
          <tr key={user.id} className="border-b border-slate-200 dark:border-slate-800">
            <td className="px-3 py-3 text-slate-900 dark:text-slate-200 sm:px-4">{user.name}</td>
            <td className="px-3 py-3 text-slate-600 dark:text-slate-400 sm:px-4">{user.email}</td>
            <td className="px-3 py-3 sm:px-4">
              <span
                className={`rounded-full px-2 py-1 text-xs font-semibold ${
                  user.isActive
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                    : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                }`}
              >
                {user.isActive ? "Active" : "Inactive"}
              </span>
            </td>
            <td className="px-3 py-3 sm:px-4">
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`${editBasePath}/${user.id}/edit`}
                  className="inline-flex min-h-9 items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={pendingId === user.id}
                  onClick={() =>
                    setConfirmState({
                      action: user.isActive ? "deactivate" : "activate",
                      userId: user.id,
                      userName: user.name,
                    })
                  }
                  className="inline-flex min-h-9 items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {pendingId === user.id
                    ? "Saving..."
                    : user.isActive
                      ? `Deactivate ${toggleRoleLabel}`
                      : `Activate ${toggleRoleLabel}`}
                </button>
              </div>
            </td>
          </tr>
        ))}
      </DataTable>

      <div className="flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-center sm:text-left">
          Page {currentPage} of {totalPages}
        </p>
        <div className="flex justify-center gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="min-h-10 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="min-h-10 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
