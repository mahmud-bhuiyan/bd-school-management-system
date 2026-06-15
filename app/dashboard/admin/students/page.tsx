import { auth } from "@/lib/auth";
import StudentsPanel from "@/components/dashboard/students-panel";

export default async function AdminStudentsPage() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return null;
  }

  return (
    <StudentsPanel
      title="Student List"
      description="Register students, manage class placement, and review active or inactive records. Deactivate students instead of deleting them."
      basePath="/dashboard/admin/students"
    />
  );
}
