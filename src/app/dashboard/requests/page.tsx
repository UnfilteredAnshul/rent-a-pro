"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchSentRequests, fetchIncomingRequests, transitionBooking, type BookingRow } from "@/lib/db";
import StatusBadge from "@/components/status-badge";
import { GAMES } from "@/lib/marketplace-data";

export default function RequestsPage() {
  const { user, profile } = useAuth();
  const [requests, setRequests] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  const isPro = profile?.role === "pro" || profile?.role === "both";

  useEffect(() => {
    if (!user) return;
    loadRequests();
  }, [user, isPro]);

  const loadRequests = async () => {
    if (!user) return;
    setLoading(true);
    const data = isPro
      ? await fetchIncomingRequests(user.id)
      : await fetchSentRequests(user.id);
    setRequests(data);
    setLoading(false);
  };

  const handleAction = async (bookingId: string, action: "accepted" | "cancelled") => {
    if (!user) return;
    setActionLoading(bookingId);
    setError("");
    try {
      await transitionBooking(bookingId, action, user.id);
      loadRequests();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          {isPro ? "Incoming Requests" : "My Requests"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isPro
            ? "Booking requests from clients"
            : "Track the status of your booking requests"}
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-danger/10 border border-danger/20 p-3 text-[13px] text-danger">{error}</div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : requests.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center" style={{ background: "var(--color-card)" }}>
          <p className="text-sm text-muted-foreground">
            {isPro ? "No pending requests." : "You haven't made any booking requests yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => {
            const game = GAMES.find((g) => g.id === req.pro?.game_id);
            const otherName = isPro
              ? req.client?.display_name ?? "Unknown client"
              : req.pro?.profiles?.display_name ?? "Unknown pro";

            return (
              <div
                key={req.id}
                className="rounded-xl border border-border p-4"
                style={{ background: "var(--color-card)" }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-[14px] font-semibold text-foreground truncate">{otherName}</p>
                      <StatusBadge status={req.status} />
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-muted-foreground mt-1">
                      {game && (
                        <span className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: game.accent, color: "#fff" }}>
                          {game.shortName}
                        </span>
                      )}
                      <span>{req.hours}h session</span>
                      <span>{new Date(req.created_at).toLocaleDateString()}</span>
                      {req.notes && <span className="truncate max-w-[200px]">Note: {req.notes}</span>}
                    </div>
                    <p className="text-[14px] font-bold text-primary mt-2">
                      {req.currency === "INR" ? "₹" : req.currency === "EUR" ? "€" : req.currency === "JPY" ? "¥" : "$"}
                      {Number(req.total).toLocaleString()}
                    </p>
                  </div>

                  {isPro && req.status === "pending" && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={actionLoading === req.id}
                        onClick={() => handleAction(req.id, "accepted")}
                        className="rounded-lg bg-primary px-4 py-2 text-[12px] font-semibold text-white hover:opacity-90 ios-pressable disabled:opacity-50"
                      >
                        {actionLoading === req.id ? "..." : "Accept"}
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading === req.id}
                        onClick={() => handleAction(req.id, "cancelled")}
                        className="rounded-lg px-4 py-2 text-[12px] font-semibold text-danger hover:bg-danger/10 ios-pressable disabled:opacity-50"
                      >
                        Decline
                      </button>
                    </div>
                  )}

                  {!isPro && req.status === "pending" && (
                    <button
                      type="button"
                      disabled={actionLoading === req.id}
                      onClick={() => handleAction(req.id, "cancelled")}
                      className="rounded-lg px-4 py-2 text-[12px] font-semibold text-danger hover:bg-danger/10 ios-pressable disabled:opacity-50 shrink-0"
                    >
                      {actionLoading === req.id ? "..." : "Cancel"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
