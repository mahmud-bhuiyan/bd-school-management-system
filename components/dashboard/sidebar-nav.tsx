"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScrollableUl } from "@/components/dashboard/scrollable-pane";
import type { UserRole } from "@/lib/constants";
import { DASHBOARD_NAV, ROLE_LABELS } from "@/lib/constants";

type SidebarNavProps = {
  role: UserRole;
  onNavigate?: () => void;
  /** Drawer supplies its own top bar; only the link list is rendered. */
  variant?: "default" | "drawer";
};

const linkInactive =
  "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white";
const linkActive =
  "bg-slate-900 text-white dark:bg-white dark:text-slate-900";

export default function SidebarNav({ role, onNavigate, variant = "default" }: SidebarNavProps) {
  const pathname = usePathname();
  const navItems = DASHBOARD_NAV[role];

  if (variant === "drawer") {
    return (
      <nav className="flex min-h-0 flex-1 flex-col">
        <ScrollableUl className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {navItems.map((item) => {
            const isParentRoute = navItems.some(
              (otherItem) => otherItem.href !== item.href && otherItem.href.startsWith(`${item.href}/`)
            );
            const isActive = isParentRoute
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={item.label}
                  onClick={onNavigate}
                  className={`block truncate rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive ? linkActive : linkInactive
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ScrollableUl>
      </nav>
    );
  }

  return (
    <nav className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 flex-col justify-center border-b border-slate-200 bg-slate-50 px-5 dark:border-slate-800 dark:bg-[#07122d]/95">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          BD School
        </p>
        <h2 className="truncate text-sm font-bold leading-tight text-slate-900 dark:text-white">
          {ROLE_LABELS[role]} Panel
        </h2>
      </div>

      <ScrollableUl className="min-h-0 flex-1 space-y-1 overflow-y-auto px-5 py-4">
        {navItems.map((item) => {
          const isParentRoute = navItems.some(
            (otherItem) => otherItem.href !== item.href && otherItem.href.startsWith(`${item.href}/`)
          );
          const isActive = isParentRoute
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                title={item.label}
                onClick={onNavigate}
                className={`block truncate rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? linkActive : linkInactive
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ScrollableUl>
    </nav>
  );
}
