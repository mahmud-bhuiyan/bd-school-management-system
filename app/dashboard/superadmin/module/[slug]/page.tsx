import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import PlaceholderModulePage from "@/components/dashboard/placeholder-module-page";
import { isPlaceholderSlugForRole, PLACEHOLDER_MODULES } from "@/lib/dashboard-modules";

type Props = { params: Promise<{ slug: string }> };

export default async function SuperAdminPlaceholderModulePage({ params }: Props) {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") return null;

  const { slug } = await params;
  if (!isPlaceholderSlugForRole("superadmin", slug)) {
    notFound();
  }

  const mod = PLACEHOLDER_MODULES.find((m) => m.slug === slug);
  if (!mod) notFound();

  return <PlaceholderModulePage title={mod.label} />;
}
