import { auth } from "@/lib/auth";
import ClassForm from "@/components/dashboard/class-form";
import { DashboardFormCard } from "@/components/dashboard/form-fields";

export default async function SuperAdminAddClassPage() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return null;
  }

  const listHref = "/dashboard/superadmin/classes";

  return (
    <DashboardFormCard
      title="Add class"
      description="Class code is a number from 1 to 99 and appears in the student ID (e.g. code 5 → …05…)."
    >
      <ClassForm mode="create" cancelHref={listHref} listHref={listHref} />
    </DashboardFormCard>
  );
}
