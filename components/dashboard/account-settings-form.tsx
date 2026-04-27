"use client";

import type { ChangeEvent, FormEvent } from "react";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { DashboardInput } from "@/components/dashboard/form-fields";
import { ROLE_LABELS, type UserRole } from "@/lib/constants";
import { USER_PHONE_DIGITS, isUserPhoneOrEmpty, sanitizeUserPhoneInput } from "@/lib/user-phone";

type AccountSettingsFormProps = {
  userId: string;
  role: UserRole;
  initial: {
    name: string;
    email: string;
    phone: string;
  };
};

const roleHome: Record<UserRole, string> = {
  superadmin: "/dashboard/superadmin",
  admin: "/dashboard/admin",
  teacher: "/dashboard/teacher",
};

function trimEq(a: string, b: string) {
  return a.trim() === b.trim();
}

export default function AccountSettingsForm({ userId, role, initial }: AccountSettingsFormProps) {
  const router = useRouter();
  const { update } = useSession();
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone);

  const [profileLoading, setProfileLoading] = useState(false);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (!passwordModalOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPasswordModalOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [passwordModalOpen]);

  useEffect(() => {
    setName(initial.name);
    setEmail(initial.email);
    setPhone(initial.phone);
  }, [initial.name, initial.email, initial.phone]);

  const hasProfileChanges = useMemo(
    () =>
      !trimEq(name, initial.name) ||
      !trimEq(email, initial.email) ||
      phone !== initial.phone,
    [name, email, phone, initial.name, initial.email, initial.phone]
  );

  function openPasswordModal() {
    setPasswordModalOpen(true);
  }

  function closePasswordModal() {
    setPasswordModalOpen(false);
  }

  async function onProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasProfileChanges) return;
    setProfileLoading(true);
    const nextName = name.trim();
    const nextEmail = email.trim();
    const nextPhone = sanitizeUserPhoneInput(phone);

    if (!nextName) {
      toast.error("Name is required");
      setProfileLoading(false);
      return;
    }

    if (!isUserPhoneOrEmpty(nextPhone)) {
      toast.error(`Phone must be exactly ${USER_PHONE_DIGITS} digits, or leave it blank`);
      setProfileLoading(false);
      return;
    }

    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nextName,
        email: nextEmail,
        phone: nextPhone,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { message?: string };

    if (!res.ok) {
      toast.error(data.message ?? "Could not save profile");
      setProfileLoading(false);
      return;
    }

    await update({
      user: {
        name: nextName,
        email: nextEmail,
      },
    });
    toast.success("Profile saved.");
    router.refresh();
    setProfileLoading(false);
  }

  async function onPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPwLoading(true);
    const form = event.currentTarget;
    const fd = new FormData(form);
    const currentPassword = String(fd.get("currentPassword") ?? "");
    const newPassword = String(fd.get("newPassword") ?? "");
    const confirmPassword = String(fd.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match");
      setPwLoading(false);
      return;
    }

    const res = await fetch(`/api/users/${userId}/password`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json().catch(() => ({}))) as { message?: string };

    if (!res.ok) {
      toast.error(data.message ?? "Could not update password");
      setPwLoading(false);
      return;
    }

    form.reset();
    router.refresh();
    setPwLoading(false);
    closePasswordModal();
    toast.success("Password updated.");
  }

  const home = roleHome[role];

  const passwordModal =
    passwordModalOpen && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
              type="button"
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
              aria-label="Close dialog"
              onClick={closePasswordModal}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="password-modal-title"
              className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <h2
                  id="password-modal-title"
                  className="text-lg font-semibold text-slate-900 dark:text-slate-100"
                >
                  Change password
                </h2>
                <button
                  type="button"
                  onClick={closePasswordModal}
                  className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={onPasswordSubmit} className="grid gap-4 p-4 sm:p-6">
                <DashboardInput
                  name="currentPassword"
                  type="password"
                  label="Current password"
                  required
                  minLength={6}
                />
                <DashboardInput name="newPassword" type="password" label="New password" required minLength={6} />
                <DashboardInput
                  name="confirmPassword"
                  type="password"
                  label="Confirm new password"
                  required
                  minLength={6}
                />
                <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={closePasswordModal}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pwLoading}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
                  >
                    {pwLoading ? "Saving…" : "Update password"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <form onSubmit={onProfileSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Role</span>
              <input
                readOnly
                value={ROLE_LABELS[role]}
                className="min-h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
              />
            </label>
          </div>
          <DashboardInput
            name="name"
            label="Full name"
            value={name}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
            required
          />
          <DashboardInput
            name="email"
            type="email"
            label="Email"
            value={email}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
          />
          <div className="md:col-span-2">
            <DashboardInput
              name="phone"
              type="text"
              label="Phone number"
              placeholder={`${USER_PHONE_DIGITS}-digit mobile (optional)`}
              value={phone}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPhone(sanitizeUserPhoneInput(e.target.value))}
              inputMode="numeric"
              maxLength={USER_PHONE_DIGITS}
              autoComplete="tel-national"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={profileLoading || !hasProfileChanges}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
            >
              {profileLoading ? "Saving…" : "Save profile"}
            </button>
            <button
              type="button"
              onClick={openPasswordModal}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Change password
            </button>
            <Link
              href={home}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
      {passwordModal}
    </div>
  );
}
