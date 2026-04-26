import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  DashboardFormActions,
  DashboardFormCard,
  DashboardInput,
} from "@/components/dashboard/form-fields";
import { User } from "@/models/User";

async function createTeacher(formData: FormData) {
  "use server";
  const session = await auth();
  if (!session || session.user.role !== "superadmin") return;

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "").trim();

  if (!name || !email || password.length < 6) return;

  await connectDB();
  const existing = await User.findOne({ email });
  if (existing) return;

  await User.create({
    name,
    email,
    password,
    role: "teacher",
    createdBy: session.user.id,
  });

  revalidatePath("/dashboard/superadmin/teachers");
  redirect("/dashboard/superadmin/teachers");
}

export default async function AddTeacherPage() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") return null;

  return (
    <DashboardFormCard
      title="Add Teacher"
      description="Create a new teacher account using the reusable user form."
    >
      <form action={createTeacher} className="grid gap-4 md:grid-cols-2">
        <DashboardInput name="name" label="Full name" placeholder="Full name" required />
        <DashboardInput
          name="email"
          type="email"
          label="Email"
          placeholder="Email address"
          required
        />
        <DashboardInput
          name="password"
          type="password"
          label="Password"
          placeholder="At least 6 characters"
          minLength={6}
          required
        />
        <div className="md:col-span-2">
          <DashboardFormActions
            submitLabel="Create Teacher"
            cancelHref="/dashboard/superadmin/teachers"
          />
        </div>
      </form>
    </DashboardFormCard>
  );
}
