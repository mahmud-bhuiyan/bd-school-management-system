import Link from "next/link";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { getPublicBranding } from "@/lib/public-site-queries";
import { getSiteUrl } from "@/lib/site-url";
import ThemePreferenceSelect from "@/components/theme/theme-preference-select";

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getPublicBranding();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: branding.schoolName,
      template: `%s | ${branding.schoolName}`,
    },
    description: branding.slogan || `Official website of ${branding.schoolName}.`,
  };
}

export default async function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const branding = await getPublicBranding();

  return (
    <div
      className="flex min-h-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
      style={
        {
          "--brand-primary": branding.primaryColor,
          "--brand-secondary": branding.secondaryColor,
        } as CSSProperties
      }
    >
      <header className="border-b border-slate-200/90 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/50">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4 sm:px-6 sm:py-4">
          <Link href="/" className="flex min-w-0 max-w-full items-center gap-3 sm:max-w-[min(100%,28rem)]">
            {branding.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={branding.logoUrl}
                alt=""
                width={44}
                height={44}
                className="h-10 w-10 shrink-0 rounded-lg object-cover sm:h-11 sm:w-11"
              />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-[var(--brand-primary)] sm:text-lg">
                {branding.schoolName}
              </p>
              {branding.slogan ? (
                <p className="truncate text-xs text-slate-600 dark:text-slate-400">{branding.slogan}</p>
              ) : null}
            </div>
          </Link>

          <div className="flex w-full min-w-0 flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-1 sm:flex-row sm:items-center sm:justify-end sm:gap-4 md:gap-6">
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium sm:justify-end">
              <Link
                href="/"
                className="text-slate-700 underline-offset-4 hover:text-[var(--brand-primary)] hover:underline dark:text-slate-300"
              >
                Home
              </Link>
            </nav>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end sm:gap-3">
              <ThemePreferenceSelect variant="public" className="shrink-0" />
              <Link
                href="/login"
                className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] dark:border-slate-600 dark:text-slate-100 dark:hover:border-[var(--brand-primary)]"
              >
                Staff login
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="min-w-0 max-w-full break-words">{children}</div>
      </div>

      <footer className="mt-auto border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
        © {new Date().getFullYear()} {branding.schoolName}
      </footer>
    </div>
  );
}
