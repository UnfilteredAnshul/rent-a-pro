"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchReports, type ReportRow } from "@/lib/db";
import StatusBadge from "@/components/status-badge";
import Link from "next/link";

export default function ReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchReports(user.id).then((rows) => {
      setReports(rows);
      setLoading(false);
    });
  }, [user]);

  const categoryLabels: Record<string, string> = {
    cheating: "Cheating / Boosting",
    toxic: "Toxic Behavior",
    account_sharing: "Account Sharing",
    fake_profile: "Fake Profile",
    no_show: "No Show",
    harassment: "Harassment",
    other: "Other",
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">Reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">Reports you have filed</p>
        </div>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : reports.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center" style={{ background: "var(--color-card)" }}>
          <p className="text-sm text-muted-foreground">No reports filed yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r.id} className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-semibold text-foreground truncate">{r.title}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    {categoryLabels[r.category] ?? r.category} · Against @{r.reported?.handle ?? "unknown"}
                  </p>
                  <p className="mt-1 text-[13px] text-muted-foreground line-clamp-2">{r.description}</p>
                  {r.admin_notes && (
                    <p className="mt-2 text-[12px] text-primary italic">Admin: {r.admin_notes}</p>
                  )}
                </div>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
