"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { transitionBooking } from "@/lib/db";

const CANCEL_REASONS = [
  "Schedule conflict",
  "Game mismatch",
  "No response",
  "Changed my mind",
  "Other",
];

export default function BookingActions({
  bookingId,
  status,
  isPro,
  otherName,
  onAction,
}: {
  bookingId: string;
  status: string;
  isPro: boolean;
  otherName: string;
  onAction: () => void;
}) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleAction = async (action: "accepted" | "completed" | "cancelled", cancelReason?: string) => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      await transitionBooking(bookingId, action, user.id, cancelReason);
      onAction();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setLoading(false);
      setShowCancel(false);
    }
  };

  if (status === "completed") {
    return null;
  }

  if (status === "cancelled") {
    return (
      <p className="text-[13px] text-muted-foreground italic">This booking was cancelled.</p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {status === "pending" && isPro && (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleAction("accepted")}
            className="flex-1 ios-btn-primary text-sm"
          >
            {loading ? "..." : "Accept"}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => setShowCancel(true)}
            className="flex-1 ios-btn-secondary text-sm"
          >
            Decline
          </button>
        </div>
      )}

      {status === "accepted" && isPro && (
        <button
          type="button"
          disabled={loading}
          onClick={() => handleAction("completed")}
          className="w-full ios-btn-primary text-sm"
        >
          {loading ? "..." : "Mark Complete"}
        </button>
      )}

      {status === "accepted" && !isPro && (
        <button
          type="button"
          disabled={loading}
          onClick={() => setShowCancel(true)}
          className="w-full ios-btn-secondary text-sm text-danger"
        >
          Cancel Booking
        </button>
      )}

      {status === "pending" && !isPro && (
        <button
          type="button"
          disabled={loading}
          onClick={() => setShowCancel(true)}
          className="w-full ios-btn-secondary text-sm text-danger"
        >
          Cancel Request
        </button>
      )}

      {showCancel && (
        <div className="rounded-xl border border-border p-3 mt-2" style={{ background: "var(--color-card)" }}>
          <p className="text-[13px] font-semibold text-foreground mb-2">Reason for cancellation</p>
          <div className="flex flex-col gap-1.5">
            {CANCEL_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                className={`rounded-lg px-3 py-2 text-[13px] text-left ios-pressable ${
                  reason === r ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              disabled={!reason || loading}
              onClick={() => handleAction("cancelled", reason)}
              className="flex-1 ios-btn-primary text-sm disabled:opacity-30"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => { setShowCancel(false); setReason(""); }}
              className="flex-1 ios-btn-secondary text-sm"
            >
              Back
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="text-[12px] text-danger mt-1">{error}</p>
      )}
    </div>
  );
}
