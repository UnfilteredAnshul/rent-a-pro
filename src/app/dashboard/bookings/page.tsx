"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchBookings, type BookingRow } from "@/lib/db";
import StatusBadge from "@/components/status-badge";
import BookingActions from "@/components/booking-actions";
import ReviewForm from "@/components/review-form";

type Filter = "all" | "pending" | "accepted" | "completed" | "cancelled";

export default function BookingsPage() {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  const isPro = profile?.role === "pro" || profile?.role === "both";

  const loadBookings = () => {
    if (!user) return;
    fetchBookings(user.id, isPro ? "pro" : "client").then((rows) => {
      setBookings(rows);
      setLoading(false);
    });
  };

  useEffect(() => { loadBookings(); }, [user, isPro]);

  const filtered = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">Bookings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {isPro ? "Manage your incoming booking requests" : "Track your booking requests"}
      </p>

      <div className="flex gap-1.5 overflow-x-auto pb-2 mt-4 mb-4">
        {(["all", "pending", "accepted", "completed", "cancelled"] as const).map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-semibold ios-pressable ${filter === f ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : filtered.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center" style={{ background: "var(--color-card)" }}>
          <p className="text-sm text-muted-foreground">No bookings found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => {
            const otherName = isPro ? b.client?.display_name ?? "Unknown" : b.pro?.profiles?.display_name ?? "Unknown";
            const otherHandle = isPro ? b.client?.handle ?? "" : b.pro?.profiles?.handle ?? "";
            const sym = b.currency === "INR" ? "₹" : b.currency === "EUR" ? "€" : "$";

            return (
              <div key={b.id} className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-semibold text-foreground truncate">{otherName}</p>
                      <span className="text-[12px] text-muted-foreground">@{otherHandle}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[12px] text-muted-foreground">
                      <span>{b.hours}h session</span>
                      <span>·</span>
                      <span>{new Date(b.created_at).toLocaleDateString()}</span>
                      {b.pro?.game_id && (<><span>·</span><span className="uppercase font-semibold">{b.pro.game_id}</span></>)}
                    </div>
                    {b.cancel_reason && <p className="mt-1 text-[12px] text-danger">Reason: {b.cancel_reason}</p>}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={b.status} />
                    <span className="text-[16px] font-bold text-foreground">{sym}{Number(b.total).toLocaleString()}</span>
                  </div>
                </div>

                <div className="mt-3">
                  <BookingActions bookingId={b.id} status={b.status} isPro={isPro} otherName={otherName} onAction={loadBookings} />
                </div>

                {b.status === "completed" && (
                  <div className="mt-3">
                    <ReviewForm
                      bookingId={b.id}
                      targetUserId={isPro ? b.client_id : (b.pro?.profiles as unknown as { id: string })?.id ?? ""}
                      targetName={otherName}
                      onDone={loadBookings}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
