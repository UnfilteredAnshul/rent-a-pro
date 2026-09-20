"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { createReview } from "@/lib/db";

export default function ReviewForm({
  bookingId,
  targetUserId,
  targetName,
  onDone,
}: {
  bookingId: string;
  targetUserId: string;
  targetName: string;
  onDone: () => void;
}) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!user || rating === 0) return;
    setLoading(true);
    setError("");
    try {
      await createReview(bookingId, user.id, targetUserId, rating, comment);
      onDone();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
      <p className="text-[14px] font-semibold text-foreground mb-1">Rate your experience with {targetName}</p>
      <p className="text-[12px] text-muted-foreground mb-3">Your review will be visible on their profile.</p>

      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            onClick={() => setRating(star)}
            className="text-2xl ios-pressable"
          >
            <span className={star <= (hoverRating || rating) ? "text-amber-400" : "text-gray-300 dark:text-gray-600"}>
              ★
            </span>
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience (optional)"
        rows={3}
        className="w-full ios-input resize-none"
      />

      {error && (
        <p className="text-[12px] text-danger mt-2">{error}</p>
      )}

      <button
        type="button"
        disabled={rating === 0 || loading}
        onClick={handleSubmit}
        className="mt-3 w-full ios-btn-primary text-sm disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {loading ? "Submitting..." : "Submit Review"}
      </button>
    </div>
  );
}
