import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import UsersTable from "@/components/dashboard/users-table";
import { User } from "@/models/User";

type AdminTeacherUsersPanelProps = {
  title: string;
  description: string;
  tableTitle: string;
};

export default async function AdminTeacherUsersPanel({
  title,
  description,
  tableTitle,
}: AdminTeacherUsersPanelProps) {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return null;
  }

  await connectDB();
  const teachers = await User.find({ role: "teacher" })
    .sort({ createdAt: -1 })
    .select("name email isActive createdAt");

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>
      </div>
      <UsersTable
        title={tableTitle}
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
    </>
  );
}
