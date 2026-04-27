import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import AccountSettingsForm from "@/components/dashboard/account-settings-form";
import { connectDB } from "@/lib/db";
import { sanitizeUserPhoneInput } from "@/lib/user-phone";
import { User } from "@/models/User";

export default async function AccountPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  await connectDB();
  const user = await User.findById(session.user.id).select("name email phone role");
  if (!user) {
    redirect("/login");
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Account settings</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Update your name, email, phone, or password. Your role cannot be changed from this screen. Phone must be
          exactly 11 digits when provided, or leave it blank.
        </p>
      </div>
      <AccountSettingsForm
        userId={session.user.id}
        role={user.role}
        initial={{
          name: user.name,
          email: user.email,
          phone: sanitizeUserPhoneInput(user.phone ?? ""),
        }}
      />
    </section>
  );
}
