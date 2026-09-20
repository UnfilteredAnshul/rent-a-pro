"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchBookings, type BookingRow } from "@/lib/db";
import StatusBadge from "@/components/status-badge";
import Link from "next/link";

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  const isPro = profile?.role === "pro" || profile?.role === "both";

  useEffect(() => {
    if (!user) return;
    fetchBookings(user.id, isPro ? "pro" : "client").then((rows) => {
      setBookings(rows);
      setLoading(false);
    });
  }, [user, isPro]);

  const active = bookings.filter((b) => ["pending", "accepted"].includes(b.status));
  const completed = bookings.filter((b) => b.status === "completed");
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  const totalSpent = completed.reduce((sum, b) => sum + Number(b.total), 0);
  const totalHours = completed.reduce((sum, b) => sum + b.hours, 0);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
        {isPro ? "Pro Dashboard" : "My Dashboard"}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Welcome back, {profile?.display_name}
      </p>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Active" value={String(active.length)} />
        <StatCard label="Completed" value={String(completed.length)} />
        <StatCard label={isPro ? "Total Earned" : "Total Spent"} value={completed.length > 0 ? `${bookings[0]?.currency === "INR" ? "₹" : bookings[0]?.currency === "EUR" ? "€" : "$"}${totalSpent.toLocaleString()}` : "$0"} />
        <StatCard label="Total Hours" value={String(totalHours)} />
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-foreground">Recent Bookings</h2>
          <Link href="/dashboard/bookings" className="text-sm text-primary font-medium ios-pressable">View all</Link>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-border p-8 text-center" style={{ background: "var(--color-card)" }}>
            <p className="text-sm text-muted-foreground">No bookings yet.</p>
            <Link href="/browse" className="mt-3 inline-block ios-btn-primary text-sm px-4">
              Browse Pros
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {bookings.slice(0, 5).map((b) => (
              <Link
                key={b.id}
                href={`/dashboard/bookings?id=${b.id}`}
                className="flex items-center justify-between rounded-xl border border-border p-4 hover:bg-muted/50 ios-pressable"
                style={{ background: "var(--color-card)" }}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-foreground truncate">
                    {isPro
                      ? b.client?.display_name ?? "Unknown client"
                      : b.pro?.profiles?.display_name ?? "Unknown pro"}
                  </p>
                  <p className="text-[12px] text-muted-foreground mt-0.5">
                    {b.hours}h session · {new Date(b.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-3">
                  <StatusBadge status={b.status} />
                  <span className="text-[14px] font-bold text-foreground">
                    {b.currency === "INR" ? "₹" : b.currency === "EUR" ? "€" : "$"}{Number(b.total).toLocaleString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-[20px] font-bold text-foreground">{value}</p>
    </div>
  );
}
