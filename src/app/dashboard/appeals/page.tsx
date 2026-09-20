"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchAppeals, type AppealRow } from "@/lib/db";
import StatusBadge from "@/components/status-badge";
import Link from "next/link";

export default function AppealsPage() {
  const { user, profile } = useAuth();
  const [appeals, setAppeals] = useState<AppealRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchAppeals(user.id).then((rows) => {
      setAppeals(rows);
      setLoading(false);
    });
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">Appeals</h1>
          <p className="mt-1 text-sm text-muted-foreground">Appeal terminations or report decisions</p>
        </div>
        {profile && !profile.is_active && (
          <Link href="/dashboard/appeals/new" className="ios-btn-primary text-sm px-4">
            File Appeal
          </Link>
        )}
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : appeals.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center" style={{ background: "var(--color-card)" }}>
          <p className="text-sm text-muted-foreground">No appeals filed.</p>
          {profile && !profile.is_active && (
            <Link href="/dashboard/appeals/new" className="mt-3 inline-block ios-btn-primary text-sm px-4">
              File an Appeal
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {appeals.map((a) => (
            <div key={a.id} className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-semibold text-foreground">Appeal</p>
                    <StatusBadge status={a.status} />
                  </div>
                  {a.termination_reason && (
                    <p className="mt-1 text-[12px] text-muted-foreground">Reason: {a.termination_reason}</p>
                  )}
                  <p className="mt-2 text-[13px] text-muted-foreground line-clamp-3">{a.explanation}</p>
                  {a.admin_notes && (
                    <p className="mt-2 text-[12px] text-primary italic">Admin: {a.admin_notes}</p>
                  )}
                </div>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
