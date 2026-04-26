import { cache } from "react";
import { connectDB } from "@/lib/db";
import { SchoolSettings } from "@/models/SchoolSettings";

export type PublicBranding = {
  schoolName: string;
  slogan: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
};

export type SchoolPublicContext = PublicBranding & {
  contactEmail: string;
  contactPhone: string;
  address: string;
  publicWelcomeText: string;
  metaDescription: string;
};

function safeHex(input: string | undefined, fallback: string): string {
  const v = (input ?? "").trim();
  return /^#[0-9A-Fa-f]{6}$/.test(v) ? v : fallback;
}

async function loadSchoolPublicContext(): Promise<SchoolPublicContext> {
  await connectDB();
  const s = await SchoolSettings.findOne().lean();
  return {
    schoolName: s?.schoolName?.trim() || "School",
    slogan: s?.slogan?.trim() || "",
    logoUrl: s?.logoUrl?.trim() || "",
    primaryColor: safeHex(s?.primaryColor, "#0ea5e9"),
    secondaryColor: safeHex(s?.secondaryColor, "#64748b"),
    contactEmail: s?.contactEmail?.trim() || "",
    contactPhone: s?.contactPhone?.trim() || "",
    address: s?.address?.trim() || "",
    publicWelcomeText: s?.publicWelcomeText?.trim() || "",
    metaDescription: s?.metaDescription?.trim() || "",
  };
}

/** Single settings read per request (layout + public home). */
export const getSchoolPublicContext = cache(loadSchoolPublicContext);

/** Deduped per request when used from layout + page. */
export const getPublicBranding = cache(async (): Promise<PublicBranding> => {
  const c = await getSchoolPublicContext();
  return {
    schoolName: c.schoolName,
    slogan: c.slogan,
    logoUrl: c.logoUrl,
    primaryColor: c.primaryColor,
    secondaryColor: c.secondaryColor,
  };
});
