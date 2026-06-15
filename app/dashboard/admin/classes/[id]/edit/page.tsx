import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getClassById } from "@/lib/class-query";
import ClassForm from "@/components/dashboard/class-form";
import { DashboardFormCard } from "@/components/dashboard/form-fields";

type Params = {
  params: Promise<{ id: string }>;
};

export default async function AdminEditClassPage({ params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return null;
  }

  const { id } = await params;
  const schoolClass = await getClassById(id);
  if (!schoolClass) {
    notFound();
  }

  const listHref = "/dashboard/admin/classes";

  return (
    <DashboardFormCard
      title="Edit class"
      description={`Update ${schoolClass.name}. Deactivating hides this class from new student registration.`}
    >
      <ClassForm mode="edit" cancelHref={listHref} listHref={listHref} schoolClass={schoolClass} />
    </DashboardFormCard>
  );
}
