import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { updateSchoolSettingsFromForm } from "@/lib/actions/school-settings";
import SchoolSettingsForm from "@/components/dashboard/school-settings-form";
import { SchoolSettings } from "@/models/SchoolSettings";

export default async function AdminSchoolSettingsPage() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    redirect("/dashboard");
  }

  await connectDB();
  const settings = await SchoolSettings.findOne();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">School website</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Branding, contact details, and text shown on the public school site. Staff sign in from
          the public &quot;Staff login&quot; button and are sent to the right dashboard by role.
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
