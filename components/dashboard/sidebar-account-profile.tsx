"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { DASHBOARD_ACCOUNT_HREF, ROLE_LABELS, type UserRole } from "@/lib/constants";

function userInitials(name: string | null | undefined): string {
  const n = (name ?? "").trim();
  if (!n) return "?";
  const parts = n.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const a = parts[0][0];
  const b = parts[parts.length - 1][0];
  return `${a}${b}`.toUpperCase();
}

type SidebarAccountProfileProps = {
  onNavigate?: () => void;
  paddingX: string;
};

export default function SidebarAccountProfile({ onNavigate, paddingX }: SidebarAccountProfileProps) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const active = pathname === DASHBOARD_ACCOUNT_HREF || pathname.startsWith(`${DASHBOARD_ACCOUNT_HREF}/`);

  const name = session?.user?.name ?? "Account";
  const role = session?.user?.role as UserRole | undefined;
  const roleLabel = role ? ROLE_LABELS[role] : "—";

  return (
    <div
      className={`shrink-0 border-t border-slate-200 bg-white py-3 dark:border-slate-800 dark:bg-[#08183a] ${paddingX}`}
    >
      <Link
        href={DASHBOARD_ACCOUNT_HREF}
        onClick={onNavigate}
        aria-label="Account settings"
        title="Account settings"
        className={`flex items-center gap-3 rounded-xl px-2 py-2 transition ${
          active
            ? "bg-slate-100 ring-1 ring-slate-200 dark:bg-white/10 dark:ring-white/10"
            : "hover:bg-slate-50 dark:hover:bg-white/5"
        }`}
        aria-current={active ? "page" : undefined}
      >
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-600 text-xs font-semibold text-white dark:bg-violet-500"
          aria-hidden
        >
          {status === "loading" ? "…" : userInitials(name)}
        </span>
        <span className="min-w-0 flex-1 text-left leading-tight">
          <span className="block truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {status === "loading" ? "Loading…" : name}
          </span>
          <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">{roleLabel}</span>
        </span>
        <span
          className="inline-flex shrink-0 items-center rounded-full border border-slate-300 px-2.5 py-1 text-slate-700 dark:border-slate-600 dark:text-slate-200"
          aria-hidden
        >
          <Settings className="h-3.5 w-3.5" aria-hidden />
        </span>
      </Link>
    </div>
  );
}
