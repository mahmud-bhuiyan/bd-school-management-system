import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import UsersTable from "@/components/dashboard/users-table";
import { User } from "@/models/User";

export default async function SuperAdminAdminsPage() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return null;
  }

  await connectDB();
  const admins = await User.find({ role: "admin" })
    .sort({ createdAt: -1 })
    .select("name email isActive createdAt");

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Manage Admins</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          View all admin users, search quickly, and manage account status.
        </p>
      </div>
      <UsersTable
        title="Admin Accounts"
        users={admins.map((admin) => ({
          id: String(admin._id),
          name: admin.name,
          email: admin.email,
          isActive: admin.isActive,
        }))}
        editBasePath="/dashboard/superadmin/admins"
        addHref="/dashboard/superadmin/admins/add"
        addLabel="Add Admin"
        toggleRoleLabel="admin"
      />
    </section>
  );
}
