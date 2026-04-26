import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSchoolPublicContext } from "@/lib/public-site-queries";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSchoolPublicContext();
  const description =
    site.metaDescription.trim() ||
    site.slogan.trim() ||
    `Official website of ${site.schoolName}.`;

  return {
    metadataBase: new URL(getSiteUrl()),
    title: { absolute: site.schoolName },
    description,
    openGraph: {
      title: site.schoolName,
      description,
      type: "website",
    },
  };
}

export default async function PublicSchoolHomePage() {
  const site = await getSchoolPublicContext();
  const hasContact = Boolean(site.contactEmail || site.contactPhone || site.address);

  return (
    <div className="space-y-8 sm:space-y-10 lg:space-y-12">
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-100 px-5 py-8 dark:border-slate-800 dark:from-slate-900/80 dark:to-slate-950 sm:px-8 sm:py-10 md:px-10 md:py-14">
        <p className="text-sm font-medium uppercase tracking-wider text-[var(--brand-primary)]">Welcome</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl md:text-5xl">
          {site.schoolName}
        </h1>
        {site.slogan ? (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {site.slogan}
          </p>
        ) : (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
            Information and updates for students, parents, and the community.
          </p>
        )}
      </section>

      {site.publicWelcomeText ? (
        <section className="rounded-xl border border-slate-200 bg-white px-5 py-6 dark:border-slate-800 dark:bg-slate-900/40 sm:px-8 sm:py-8">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">About our school</h2>
          <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {site.publicWelcomeText}
          </div>
        </section>
      ) : null}

      {hasContact ? (
        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Contact</h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            {site.contactEmail ? (
              <li className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-500">Email</p>
                  <a
                    href={`mailto:${site.contactEmail}`}
                    className="break-all text-sm text-slate-800 underline-offset-2 hover:text-[var(--brand-primary)] hover:underline dark:text-slate-200"
                  >
                    {site.contactEmail}
                  </a>
                </div>
              </li>
            ) : null}
            {site.contactPhone ? (
              <li className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-500">Phone</p>
                  <a
                    href={`tel:${site.contactPhone.replace(/\s/g, "")}`}
                    className="text-sm text-slate-800 underline-offset-2 hover:text-[var(--brand-primary)] hover:underline dark:text-slate-200"
                  >
                    {site.contactPhone}
                  </a>
                </div>
              </li>
            ) : null}
            {site.address ? (
              <li className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2 dark:border-slate-800 dark:bg-slate-900/50">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-500">Address</p>
                  <p className="whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-200">{site.address}</p>
                </div>
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      {!site.publicWelcomeText && !hasContact ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm leading-relaxed text-slate-600 dark:border-slate-700 dark:bg-slate-900/30 dark:text-slate-400 sm:px-6">
          School staff can add welcome text and contact details from{" "}
          <span className="font-medium text-slate-800 dark:text-slate-300">School website</span> in the admin
          panel. Staff can sign in from the <span className="font-medium text-slate-800 dark:text-slate-300">Staff login</span>{" "}
          link in the header.
        </p>
      ) : null}
    </div>
  );
}
