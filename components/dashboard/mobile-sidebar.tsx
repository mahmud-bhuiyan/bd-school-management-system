"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Menu } from "lucide-react";
import SidebarNav from "@/components/dashboard/sidebar-nav";
import { ROLE_LABELS, type UserRole } from "@/lib/constants";

type MobileSidebarProps = {
  role: UserRole;
};

export default function MobileSidebar({ role }: MobileSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open menu"
        className="inline-flex items-center rounded-lg border border-slate-300 p-2 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 xl:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>

      {isOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-50 flex xl:hidden">
              <aside className="relative z-60 flex h-full max-h-dvh w-80 max-w-[86vw] shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#08183a]">
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-4 dark:border-slate-800 dark:bg-[#07122d]/95">
                  <div className="min-w-0 pr-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      BD School
                    </p>
                    <p className="truncate text-sm font-bold leading-tight text-slate-900 dark:text-white">
                      {ROLE_LABELS[role]} Panel
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="shrink-0 rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                </div>
                <SidebarNav role={role} variant="drawer" onNavigate={() => setIsOpen(false)} />
              </aside>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setIsOpen(false)}
                className="h-full flex-1 bg-slate-900/50 dark:bg-slate-950/75"
              />
            </div>,
            document.body
          )
        : null}
    </>
  );
}
