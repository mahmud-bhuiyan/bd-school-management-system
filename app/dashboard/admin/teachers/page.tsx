import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import UsersTable from "@/components/dashboard/users-table";
import { User } from "@/models/User";

export default async function AdminTeachersPage() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return null;
  }

  await connectDB();
  const teachers = await User.find({ role: "teacher" })
    .sort({ createdAt: -1 })
    .select("name email isActive createdAt");

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Teachers</h1>
        <p className="mt-2 text-sm text-slate-400">
          Create and manage teacher accounts. Accounts are never permanently deleted from here—only
          deactivated if needed.
        </p>
      </div>
      <UsersTable
        title="Teacher accounts"
        users={teachers.map((teacher) => ({
          id: String(teacher._id),
          name: teacher.name,
          email: teacher.email,
          isActive: teacher.isActive,
        }))}
        editBasePath="/dashboard/admin/teachers"
        addHref="/dashboard/admin/teachers/add"
        addLabel="Add teacher"
        toggleRoleLabel="teacher"
      />
    </section>
  );
}
