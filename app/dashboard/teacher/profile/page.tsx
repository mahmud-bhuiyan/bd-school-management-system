import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  DashboardFormActions,
  DashboardFormCard,
  DashboardInput,
  DashboardTextarea,
} from "@/components/dashboard/form-fields";
import { User } from "@/models/User";

async function updateProfile(formData: FormData) {
  "use server";
  const session = await auth();
  if (!session || session.user.role !== "teacher") return;

  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const avatar = String(formData.get("avatar") ?? "").trim();

  if (!name) return;

  await connectDB();
  const user = await User.findById(session.user.id);
  if (!user || user.role !== "teacher") return;

  user.name = name;
  user.phone = phone || undefined;
  user.address = address || undefined;
  user.avatar = avatar || undefined;
  await user.save();

  revalidatePath("/dashboard/teacher/profile");
  redirect("/dashboard/teacher/profile");
}

export default async function TeacherProfilePage() {
  const session = await auth();
  if (!session || session.user.role !== "teacher") return null;

  await connectDB();
  const user = await User.findById(session.user.id).select("name email phone address avatar");
  if (!user) return null;

  return (
    <DashboardFormCard
      title="My profile"
      description="Your email is managed by an administrator. Update your display details below."
    >
      <form action={updateProfile} className="grid gap-4 md:grid-cols-2">
        <DashboardInput name="name" label="Full name" defaultValue={user.name} required />
        <DashboardInput
          name="email"
          type="email"
          label="Email (read-only)"
          defaultValue={user.email}
          disabled
        />
        <DashboardInput name="phone" label="Phone" defaultValue={user.phone ?? ""} />
        <DashboardInput name="avatar" label="Avatar URL" defaultValue={user.avatar ?? ""} />
        <div className="md:col-span-2">
          <DashboardTextarea
            name="address"
            label="Address"
            rows={3}
            defaultValue={user.address ?? ""}
          />
        </div>
        <div className="md:col-span-2">
          <DashboardFormActions submitLabel="Save profile" cancelHref="/dashboard/teacher" />
        </div>
      </form>
    </DashboardFormCard>
  );
}
