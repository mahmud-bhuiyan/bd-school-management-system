import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  DashboardFormActions,
  DashboardFormCard,
  DashboardInput,
} from "@/components/dashboard/form-fields";
import { User } from "@/models/User";

type Params = {
  params: Promise<{ id: string }>;
};

async function updateTeacher(formData: FormData) {
  "use server";
  const session = await auth();
  if (!session || session.user.role !== "admin") return;

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!id || !name || !email) return;

  await connectDB();
  const teacher = await User.findById(id);
  if (!teacher || teacher.role !== "teacher") return;

  const sameEmail = await User.findOne({ email, _id: { $ne: id } });
  if (sameEmail) return;

  teacher.name = name;
  teacher.email = email;
  await teacher.save();

  revalidatePath("/dashboard/admin/teachers");
  redirect("/dashboard/admin/teachers");
}

export default async function AdminEditTeacherPage({ params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "admin") return null;

  const { id } = await params;
  await connectDB();

  const teacher = await User.findById(id).select("name email role");
  if (!teacher || teacher.role !== "teacher") {
    notFound();
  }

  return (
    <DashboardFormCard title="Edit teacher" description="Update name and email for this teacher.">
      <form action={updateTeacher} className="grid gap-4 md:grid-cols-2">
        <input type="hidden" name="id" value={String(teacher._id)} />
        <DashboardInput
          name="name"
          label="Full name"
          placeholder="Full name"
          defaultValue={teacher.name}
          required
        />
        <DashboardInput
          name="email"
          type="email"
          label="Email"
          placeholder="Email address"
          defaultValue={teacher.email}
          required
        />
        <div className="md:col-span-2">
          <DashboardFormActions
            submitLabel="Save teacher"
            cancelHref="/dashboard/admin/teachers"
          />
        </div>
      </form>
    </DashboardFormCard>
  );
}
