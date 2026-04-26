import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import PlaceholderModulePage from "@/components/dashboard/placeholder-module-page";
import { isPlaceholderSlugForRole, PLACEHOLDER_MODULES } from "@/lib/dashboard-modules";

type Props = { params: Promise<{ slug: string }> };

export default async function TeacherPlaceholderModulePage({ params }: Props) {
  const session = await auth();
  if (!session || session.user.role !== "teacher") return null;

  const { slug } = await params;
  if (!isPlaceholderSlugForRole("teacher", slug)) {
    notFound();
  }

  const mod = PLACEHOLDER_MODULES.find((m) => m.slug === slug);
  if (!mod) notFound();

  return <PlaceholderModulePage title={mod.label} />;
}
