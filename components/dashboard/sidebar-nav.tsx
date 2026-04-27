"use client";

import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import SidebarAccountProfile from "@/components/dashboard/sidebar-account-profile";
import { ScrollableUl } from "@/components/dashboard/scrollable-pane";
import type { UserRole } from "@/lib/constants";
import {
  DASHBOARD_NAV,
  ROLE_LABELS,
  type DashboardNavEntry,
  type DashboardNavGroup,
  type DashboardNavLink,
} from "@/lib/constants";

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

function collectHrefs(entries: DashboardNavEntry[]): string[] {
  const hrefs: string[] = [];
  for (const entry of entries) {
    if (entry.kind === "link") {
      hrefs.push(entry.href);
    } else {
      for (const item of entry.items) {
        hrefs.push(item.href);
      }
    }
  }
  return hrefs;
}

function isHrefActive(href: string, pathname: string, allHrefs: string[]): boolean {
  const isParentRoute = allHrefs.some((h) => h !== href && h.startsWith(`${href}/`));
  return isParentRoute ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function NavGroupRow({
  group,
  pathname,
  allHrefs,
  onNavigate,
  paddingX,
}: {
  group: DashboardNavGroup;
  pathname: string;
  allHrefs: string[];
  onNavigate?: () => void;
  paddingX: string;
}) {
  const hasActiveChild = group.items.some((item) => isHrefActive(item.href, pathname, allHrefs));
  const [open, setOpen] = useState(hasActiveChild);

  useEffect(() => {
    if (hasActiveChild) setOpen(true);
  }, [hasActiveChild]);

  return (
    <li className="space-y-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${linkInactive}`}
        aria-expanded={open}
      >
        <span className="min-w-0 flex-1 truncate">{group.label}</span>
        {open ? <ChevronDown className="h-4 w-4 shrink-0 opacity-70" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
      </button>
      {open ? (
        <ul
          className={`space-y-1 border-l border-slate-200 py-0.5 dark:border-slate-700 ${paddingX === "px-4" ? "ml-3 pl-5" : "ml-4 pl-6"}`}
        >
          {group.items.map((item) => {
            const active = isHrefActive(item.href, pathname, allHrefs);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={item.label}
                  onClick={onNavigate}
                  className={`block truncate rounded-lg py-2 pl-3 pr-3 text-sm font-medium transition ${
                    active ? linkActive : linkInactive
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </li>
  );
}

function NavLinkRow({
  item,
  pathname,
  allHrefs,
  onNavigate,
}: {
  item: DashboardNavLink;
  pathname: string;
  allHrefs: string[];
  onNavigate?: () => void;
}) {
  const active = isHrefActive(item.href, pathname, allHrefs);
  return (
    <li key={item.href}>
      <Link
        href={item.href}
        title={item.label}
        onClick={onNavigate}
        className={`block truncate rounded-lg px-3 py-2 text-sm font-medium transition ${active ? linkActive : linkInactive}`}
      >
        {item.label}
      </Link>
    </li>
  );
}

function renderMainEntries(
  entries: DashboardNavEntry[],
  pathname: string,
  allHrefs: string[],
  onNavigate: (() => void) | undefined,
  paddingX: string
) {
  return entries.map((entry) =>
    entry.kind === "group" ? (
      <NavGroupRow
        key={entry.label}
        group={entry}
        pathname={pathname}
        allHrefs={allHrefs}
        onNavigate={onNavigate}
        paddingX={paddingX}
      />
    ) : (
      <NavLinkRow key={entry.href} item={entry} pathname={pathname} allHrefs={allHrefs} onNavigate={onNavigate} />
    )
  );
}

export default function SidebarNav({ role, onNavigate, variant = "default" }: SidebarNavProps) {
  const pathname = usePathname();
  const navItems = DASHBOARD_NAV[role];
  const allHrefs = useMemo(() => collectHrefs(navItems), [navItems]);
  const paddingX = variant === "drawer" ? "px-4" : "px-5";

  const mainList = (
    <ScrollableUl className={`min-h-0 flex-1 space-y-1 overflow-y-auto py-4 ${paddingX}`}>
      {renderMainEntries(navItems, pathname, allHrefs, onNavigate, paddingX)}
    </ScrollableUl>
  );

  const accountFooter = <SidebarAccountProfile onNavigate={onNavigate} paddingX={paddingX} />;

  if (variant === "drawer") {
    return (
      <nav className="flex min-h-0 flex-1 flex-col">
        {mainList}
        {accountFooter}
      </nav>
    );
  }

  return (
    <nav className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 flex-col justify-center overflow-hidden border-b border-slate-200 bg-slate-50 px-5 leading-tight dark:border-slate-800 dark:bg-[#07122d]/95">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
          BD School
        </p>
        <h2 className="truncate text-sm font-bold text-slate-900 dark:text-white">
          {ROLE_LABELS[role]} Panel
        </h2>
      </div>
      {mainList}
      {accountFooter}
    </nav>
  );
}
