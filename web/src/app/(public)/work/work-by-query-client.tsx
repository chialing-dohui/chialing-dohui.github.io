"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { WorkDetailView } from "@/components/works/work-detail-view";

function WorkQueryView() {
  const id = useSearchParams().get("id");
  return <WorkDetailView id={id} />;
}

export function WorkByQueryClient() {
  return (
    <Suspense>
      <WorkQueryView />
    </Suspense>
  );
}
