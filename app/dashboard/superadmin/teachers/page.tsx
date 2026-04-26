import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import UsersTable from "@/components/dashboard/users-table";
import { User } from "@/models/User";

export default async function SuperAdminTeachersPage() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return null;
  }

  await connectDB();
  const teachers = await User.find({ role: "teacher" })
    .sort({ createdAt: -1 })
    .select("name email isActive createdAt");

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Manage Teachers</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          View all teacher users, search quickly, and manage account status.
        </p>
      </div>
      <UsersTable
        title="Teacher Accounts"
        users={teachers.map((teacher) => ({
          id: String(teacher._id),
          name: teacher.name,
          email: teacher.email,
          isActive: teacher.isActive,
        }))}
        editBasePath="/dashboard/superadmin/teachers"
        addHref="/dashboard/superadmin/teachers/add"
        addLabel="Add Teacher"
        toggleRoleLabel="teacher"
      />
    </section>
  );
}
