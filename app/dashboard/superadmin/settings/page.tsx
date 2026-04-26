import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { updateSchoolSettingsFromForm } from "@/lib/actions/school-settings";
import SchoolSettingsForm from "@/components/dashboard/school-settings-form";
import { SchoolSettings } from "@/models/SchoolSettings";

export default async function SuperAdminSettingsPage() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    redirect("/dashboard");
  }

  await connectDB();
  const settings = await SchoolSettings.findOne();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">School website</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Public homepage branding and contact details. Point your school domain (for example{" "}
          <span className="font-mono text-slate-700 dark:text-slate-300">mihs.com</span>) at this deployment and set{" "}
          <span className="font-mono text-slate-700 dark:text-slate-300">NEXTAUTH_URL</span> to that URL so links
          and sign-in work.
        </p>
      </div>

      <SchoolSettingsForm
        action={updateSchoolSettingsFromForm}
        initialValues={{
          schoolName: settings?.schoolName ?? "BD School",
          slogan: settings?.slogan ?? "",
          logoUrl: settings?.logoUrl ?? "",
          primaryColor: settings?.primaryColor ?? "#0f172a",
          secondaryColor: settings?.secondaryColor ?? "#334155",
          contactEmail: settings?.contactEmail ?? "",
          contactPhone: settings?.contactPhone ?? "",
          address: settings?.address ?? "",
          publicWelcomeText: settings?.publicWelcomeText ?? "",
          metaDescription: settings?.metaDescription ?? "",
        }}
      />
    </section>
  );
}
