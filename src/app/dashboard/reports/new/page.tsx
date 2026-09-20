"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ReportForm from "@/components/report-form";

export default function NewReportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reportedId = searchParams.get("user_id") ?? "";
  const reportedName = searchParams.get("name") ?? "Unknown";

  if (!reportedId) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <p className="text-sm text-muted-foreground">No user specified to report.</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="font-display text-2xl font-bold tracking-tight text-foreground mb-6">File a Report</h1>
      <ReportForm reportedId={reportedId} reportedName={decodeURIComponent(reportedName)} onDone={() => router.push("/dashboard/reports")} />
    </div>
  );
}
