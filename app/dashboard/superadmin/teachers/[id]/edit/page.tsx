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
  if (!session || session.user.role !== "superadmin") return;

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

  revalidatePath("/dashboard/superadmin/teachers");
  redirect("/dashboard/superadmin/teachers");
}

export default async function EditTeacherPage({ params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") return null;

  const { id } = await params;
  await connectDB();

  const teacher = await User.findById(id).select("name email role");
  if (!teacher || teacher.role !== "teacher") {
    notFound();
  }

  return (
    <DashboardFormCard title="Edit Teacher" description="Update teacher profile details.">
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
            submitLabel="Save Teacher"
            cancelHref="/dashboard/superadmin/teachers"
          />
        </div>
      </form>
    </DashboardFormCard>
  );
}
