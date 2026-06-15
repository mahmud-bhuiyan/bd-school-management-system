import { auth } from "@/lib/auth";
import StudentsPanel from "@/components/dashboard/students-panel";

export default async function SuperAdminStudentsPage() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return null;
  }

  return (
    <StudentsPanel
      title="Student List"
      description="Register students, manage class placement, and review active or inactive records from the tabs below. Deactivate students instead of deleting them."
      basePath="/dashboard/superadmin/students"
    />
  );
}
