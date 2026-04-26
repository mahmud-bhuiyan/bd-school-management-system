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

async function updateAdmin(formData: FormData) {
  "use server";
  const session = await auth();
  if (!session || session.user.role !== "superadmin") return;

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!id || !name || !email) return;

  await connectDB();
  const admin = await User.findById(id);
  if (!admin || admin.role !== "admin") return;

  const sameEmail = await User.findOne({ email, _id: { $ne: id } });
  if (sameEmail) return;

  admin.name = name;
  admin.email = email;
  await admin.save();

  revalidatePath("/dashboard/superadmin/admins");
  redirect("/dashboard/superadmin/admins");
}

export default async function EditAdminPage({ params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") return null;

  const { id } = await params;
  await connectDB();

  const admin = await User.findById(id).select("name email role");
  if (!admin || admin.role !== "admin") {
    notFound();
  }

  return (
    <DashboardFormCard title="Edit Admin" description="Update admin profile details.">
      <form action={updateAdmin} className="grid gap-4 md:grid-cols-2">
        <input type="hidden" name="id" value={String(admin._id)} />
        <DashboardInput
          name="name"
          label="Full name"
          placeholder="Full name"
          defaultValue={admin.name}
          required
        />
        <DashboardInput
          name="email"
          type="email"
          label="Email"
          placeholder="Email address"
          defaultValue={admin.email}
          required
        />
        <div className="md:col-span-2">
          <DashboardFormActions
            submitLabel="Save Admin"
            cancelHref="/dashboard/superadmin/admins"
          />
        </div>
      </form>
    </DashboardFormCard>
  );
}
