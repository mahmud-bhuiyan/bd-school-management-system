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
  if (!session || session.user.role !== "admin") return;

  const result = await createManagedUser({
    session,
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    role: "teacher",
  });

  if (!result.ok) return;

  revalidatePath("/dashboard/admin/teachers");
  redirect("/dashboard/admin/teachers");
}

export default async function AdminAddTeacherPage() {
  const session = await auth();
  if (!session || session.user.role !== "admin") return null;

  return (
    <DashboardFormCard
      title="Add teacher"
      description="Create a teacher login. To remove access, deactivate the account from the list—users are not hard-deleted here."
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
            submitLabel="Create teacher"
            cancelHref="/dashboard/admin/teachers"
          />
        </div>
      </form>
    </DashboardFormCard>
  );
}
