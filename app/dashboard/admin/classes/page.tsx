import { auth } from "@/lib/auth";
import ClassesPanel from "@/components/dashboard/classes-panel";

export default async function AdminClassesPage() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return null;
  }

  return (
    <ClassesPanel
      title="Class List"
      description="Add classes and set how many active students each section can hold. Section and roll are assigned automatically when registering students."
      basePath="/dashboard/admin/classes"
    />
  );
}
