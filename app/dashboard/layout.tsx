import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import MobileSidebar from "@/components/dashboard/mobile-sidebar";
import { ScrollablePane } from "@/components/dashboard/scrollable-pane";
import SidebarNav from "@/components/dashboard/sidebar-nav";
import ThemePreferenceSelect from "@/components/theme/theme-preference-select";
import { ROLE_LABELS } from "@/lib/constants";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="h-screen overflow-hidden bg-slate-100 dark:bg-slate-950">
      <div className="mx-auto flex h-screen max-w-screen-2xl">
        <aside className="hidden h-screen w-72 flex-col overflow-hidden border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#08183a] xl:flex">
          <SidebarNav role={session.user.role} />
        </aside>

        <ScrollablePane className="scroll-pane--content flex h-screen min-w-0 flex-1 flex-col overflow-y-auto">
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-[#07122d]/95 sm:px-6">
            <div className="flex h-full w-full min-w-0 flex-1 flex-nowrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-3">
                <MobileSidebar role={session.user.role} />
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
                    {ROLE_LABELS[session.user.role]}
                  </p>
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {session.user.name}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-nowrap items-center gap-2 sm:gap-3">
                <ThemePreferenceSelect variant="dashboard" />
                <form
                  action={async () => {
                    "use server";
                    const { auth, signOut } = await import("@/lib/auth");
                    const { sessionToActor, writeAuditLog } = await import("@/lib/audit-log");
                    const session = await auth();
                    if (session) {
                      await writeAuditLog({
                        actor: sessionToActor(session),
                        action: "auth.logout",
                        summary: `${session.user.name ?? "User"} signed out`,
                        visibility: "school",
                      });
                    }
                    await signOut({ redirectTo: "/login" });
                  }}
                >
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            </div>
          </header>

          <main className="max-w-full flex-1 overflow-x-hidden bg-slate-50 p-4 dark:bg-[#030a1c] sm:p-6">{children}</main>
        </ScrollablePane>
      </div>
    </div>
  );
}
