"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchBookings, fetchProListings, fetchSentRequests, type BookingRow, type DbProProfile } from "@/lib/db";
import StatusBadge from "@/components/status-badge";
import Link from "next/link";

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [listings, setListings] = useState<DbProProfile[]>([]);
  const [requests, setRequests] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  const isPro = profile?.role === "pro" || profile?.role === "both";

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetchBookings(user.id, isPro ? "pro" : "client"),
      isPro ? fetchProListings(user.id) : Promise.resolve([]),
      !isPro ? fetchSentRequests(user.id) : Promise.resolve([]),
    ]).then(([b, l, r]) => {
      setBookings(b);
      setListings(l);
      setRequests(r);
      setLoading(false);
    });
  }, [user, isPro]);

  const active = bookings.filter((b) => ["pending", "accepted"].includes(b.status));
  const completed = bookings.filter((b) => b.status === "completed");

  const totalEarned = completed.reduce((sum, b) => sum + Number(b.total), 0);
  const totalHours = completed.reduce((sum, b) => sum + b.hours, 0);
  const pendingRequests = requests.filter((b) => b.status === "pending");

  const currencySymbol = (c: string) => c === "INR" ? "₹" : c === "EUR" ? "€" : c === "JPY" ? "¥" : "$";
  const firstCurrency = completed[0]?.currency ?? bookings[0]?.currency ?? "USD";

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
        {isPro ? "Pro Dashboard" : "My Dashboard"}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Welcome back, {profile?.display_name}
      </p>

      {isPro ? (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Active Bookings" value={String(active.length)} />
          <StatCard label="My Listings" value={String(listings.length)} />
          <StatCard label="Total Earned" value={completed.length > 0 ? `${currencySymbol(firstCurrency)}${totalEarned.toLocaleString()}` : "$0"} />
          <StatCard label="Hours Taught" value={String(totalHours)} />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Active" value={String(active.length)} />
          <StatCard label="Completed" value={String(completed.length)} />
          <StatCard label="Total Spent" value={completed.length > 0 ? `${currencySymbol(firstCurrency)}${totalEarned.toLocaleString()}` : "$0"} />
          <StatCard label="Hours Played" value={String(totalHours)} />
        </div>
      )}

      {isPro && (
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/dashboard/listings" className="ios-btn-primary text-sm px-5 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            Manage Listings
          </Link>
          <Link href="/dashboard/requests" className="ios-btn-secondary text-sm px-5 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            View Requests
          </Link>
        </div>
      )}

      {!isPro && (
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/browse" className="ios-btn-primary text-sm px-5 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            Browse Pros
          </Link>
          <Link href="/dashboard/requests" className="ios-btn-secondary text-sm px-5 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            My Requests {pendingRequests.length > 0 && <span className="rounded-full bg-primary text-white text-[10px] font-bold px-1.5 py-0.5">{pendingRequests.length}</span>}
          </Link>
        </div>
      )}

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
                    {currencySymbol(b.currency)}{Number(b.total).toLocaleString()}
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
