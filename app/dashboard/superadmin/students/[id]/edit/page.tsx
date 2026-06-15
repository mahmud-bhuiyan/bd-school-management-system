import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { listClasses } from "@/lib/class-query";
import { getStudentById } from "@/lib/student-query";
import StudentForm from "@/components/dashboard/student-form";
import { DashboardFormCard } from "@/components/dashboard/form-fields";

type Params = {
  params: Promise<{ id: string }>;
};

export default async function SuperAdminEditStudentPage({ params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return null;
  }

  const { id } = await params;
  const student = await getStudentById(id);
  if (!student) {
    notFound();
  }

  const listHref = "/dashboard/superadmin/students";
  const classes = await listClasses();

  return (
    <DashboardFormCard
      title="Edit student"
      description={`Update profile and class details for ${student.name}. Student ID ${student.studentId} cannot be changed.`}
    >
      <StudentForm
        mode="edit"
        cancelHref={listHref}
        listHref={listHref}
        classes={classes}
        student={student}
      />
    </DashboardFormCard>
  );
}
