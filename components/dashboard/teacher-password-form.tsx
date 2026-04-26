"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardFormCard, DashboardInput } from "@/components/dashboard/form-fields";

type TeacherPasswordFormProps = {
  userId: string;
};

export default function TeacherPasswordForm({ userId }: TeacherPasswordFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match");
      setLoading(false);
      return;
    }

    const response = await fetch(`/api/users/${userId}/password`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    const data = (await response.json().catch(() => ({}))) as { message?: string };

    if (!response.ok) {
      setError(data.message ?? "Could not update password");
      setLoading(false);
      return;
    }

    form.reset();
    setSuccess(true);
    router.refresh();
    setLoading(false);
  }

  return (
    <DashboardFormCard
      title="Change password"
      description="Use a strong password you do not reuse elsewhere."
    >
      <form onSubmit={handleSubmit} className="grid gap-4 md:max-w-md">
        <DashboardInput
          name="currentPassword"
          type="password"
          label="Current password"
          required
          minLength={6}
        />
        <DashboardInput
          name="newPassword"
          type="password"
          label="New password"
          required
          minLength={6}
        />
        <DashboardInput
          name="confirmPassword"
          type="password"
          label="Confirm new password"
          required
          minLength={6}
        />
        {error ? (
          <p className="rounded-lg border border-red-800 bg-red-950/40 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        ) : null}
        {success ? (
          <p className="rounded-lg border border-emerald-800 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-200">
            Password updated successfully.
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
          >
            {loading ? "Saving…" : "Update password"}
          </button>
          <Link
            href="/dashboard/teacher"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </Link>
        </div>
      </form>
    </DashboardFormCard>
  );
}
