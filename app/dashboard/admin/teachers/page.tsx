import AdminTeacherUsersPanel from "@/components/dashboard/admin-teacher-users-panel";

export default async function AdminTeachersPage() {
  return (
    <section className="space-y-6">
      <AdminTeacherUsersPanel
        title="Teachers"
        description="Create and manage teacher accounts. Accounts are never permanently deleted from here—only deactivated if needed."
        tableTitle="Teacher accounts"
      />
    </section>
  );
}
