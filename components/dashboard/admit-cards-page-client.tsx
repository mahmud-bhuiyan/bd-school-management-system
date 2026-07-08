"use client";

import { Suspense, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import AdmitCardsPanel from "@/components/dashboard/admit-cards-panel";
import { parseAdmitCardTerm, type AdmitCardTermValue } from "@/lib/admit-card-terms";

type AdmitCardsPageClientProps = {
  basePath: string;
};

function AdmitCardsPageClientInner({ basePath }: AdmitCardsPageClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedTerm = parseAdmitCardTerm(searchParams.get("term"));

  const setSelectedTerm = useCallback(
    (term: AdmitCardTermValue | "") => {
      const params = new URLSearchParams(searchParams.toString());
      if (term) {
        params.set("term", term);
      } else {
        params.delete("term");
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  return (
    <AdmitCardsPanel
      basePath={basePath}
      title="Admit Card"
      description="Generate and preview admit cards for active students. Select an exam term, find the student, then preview and download their PDF."
      selectedTerm={selectedTerm}
      onTermChange={setSelectedTerm}
    />
  );
}

export default function AdmitCardsPageClient({ basePath }: AdmitCardsPageClientProps) {
  return (
    <Suspense
      fallback={
        <AdmitCardsPanel
          basePath={basePath}
          title="Admit Card"
          description="Generate and preview admit cards for active students. Select an exam term, find the student, then preview and download their PDF."
          selectedTerm=""
          onTermChange={() => {}}
        />
      }
    >
      <AdmitCardsPageClientInner basePath={basePath} />
    </Suspense>
  );
}
