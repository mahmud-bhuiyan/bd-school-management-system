import { auth } from "@/lib/auth";
import { listClasses } from "@/lib/class-query";
import StudentForm from "@/components/dashboard/student-form";
import { DashboardFormCard } from "@/components/dashboard/form-fields";

export default async function SuperAdminAddStudentPage() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return null;
  }

  const listHref = "/dashboard/superadmin/students";
  const classes = await listClasses({ activeOnly: true });

  return (
    <DashboardFormCard
      title="Register student"
      description="Choose class only — section, roll, and session are assigned automatically. A unique student ID is generated from the session year and class (e.g. 202607001)."
    >
      <StudentForm
        mode="create"
        cancelHref={listHref}
        listHref={listHref}
        defaultAcademicSession={new Date().getFullYear()}
        classes={classes}
      />
    </DashboardFormCard>
  );
}
