"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AppealForm from "@/components/appeal-form";

export default function NewAppealPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reportId = searchParams.get("report_id") ?? undefined;
  const terminationReason = searchParams.get("reason") ?? undefined;

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="font-display text-2xl font-bold tracking-tight text-foreground mb-6">File an Appeal</h1>
      <AppealForm reportId={reportId} terminationReason={terminationReason ? decodeURIComponent(terminationReason) : undefined} onDone={() => router.push("/dashboard/appeals")} />
    </div>
  );
}
