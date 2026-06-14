"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { sessionToActor, writeAuditLog } from "@/lib/audit-log";
import { connectDB } from "@/lib/db";
import { SchoolSettings } from "@/models/SchoolSettings";

export async function updateSchoolSettingsFromForm(formData: FormData) {
  const session = await auth();
  if (!session || (session.user.role !== "superadmin" && session.user.role !== "admin")) {
    return;
  }

  await connectDB();

  const payload = {
    schoolName: String(formData.get("schoolName") ?? "").trim() || "BD School",
    slogan: String(formData.get("slogan") ?? "").trim(),
    logoUrl: String(formData.get("logoUrl") ?? "").trim(),
    primaryColor: String(formData.get("primaryColor") ?? "").trim() || "#0f172a",
    secondaryColor: String(formData.get("secondaryColor") ?? "").trim() || "#334155",
    contactEmail: String(formData.get("contactEmail") ?? "").trim(),
    contactPhone: String(formData.get("contactPhone") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    publicWelcomeText: String(formData.get("publicWelcomeText") ?? "").trim(),
    metaDescription: String(formData.get("metaDescription") ?? "").trim(),
  };

  const settings = await SchoolSettings.findOneAndUpdate({}, payload, {
    upsert: true,
    new: true,
    setDefaultsOnInsert: true,
  });

  await writeAuditLog({
    actor: sessionToActor(session),
    action: "settings.update",
    summary: `${session.user.name ?? "User"} updated school settings`,
    target: { type: "settings", id: String(settings._id), label: settings.schoolName },
    metadata: { changedFields: Object.keys(payload), source: "server-action" },
    visibility: "school",
  });

  revalidatePath("/dashboard/superadmin/settings");
  revalidatePath("/dashboard/admin/settings");
  revalidatePath("/");
}
