import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { createManagedUser } from "@/lib/user-mutations";
import {
  DashboardFormActions,
  DashboardFormCard,
  DashboardInput,
} from "@/components/dashboard/form-fields";

async function createTeacher(formData: FormData) {
  "use server";
  const session = await auth();
  if (!session || session.user.role !== "superadmin") return;

  const result = await createManagedUser({
    session,
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    role: "teacher",
  });

  if (!result.ok) return;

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
