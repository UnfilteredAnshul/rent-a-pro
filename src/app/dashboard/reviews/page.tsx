"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchReviews, fetchReviewsForUser, type ReviewRow } from "@/lib/db";

export default function ReviewsPage() {
  const { user } = useAuth();
  const [given, setGiven] = useState<ReviewRow[]>([]);
  const [received, setReceived] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"given" | "received">("given");

  useEffect(() => {
    if (!user) return;
    Promise.all([fetchReviews(user.id), fetchReviewsForUser(user.id)]).then(([g, r]) => {
      setGiven(g);
      setReceived(r);
      setLoading(false);
    });
  }, [user]);

  const reviews = tab === "given" ? given : received;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">Reviews</h1>
      <p className="mt-1 text-sm text-muted-foreground">Your review history</p>

      <div className="flex gap-2 mt-4 mb-6">
        {(["given", "received"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`shrink-0 rounded-lg px-4 py-2 text-[13px] font-semibold ios-pressable ${tab === t ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}>
            {t === "given" ? "Given" : "Received"}
          </button>
        ))}
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : reviews.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center" style={{ background: "var(--color-card)" }}>
          <p className="text-sm text-muted-foreground">No reviews yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-semibold text-foreground">
                  {r.reviewer?.display_name ?? "Unknown"}
                </p>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span key={s} className={s <= r.rating ? "text-amber-400" : "text-gray-300 dark:text-gray-600"}>★</span>
                  ))}
                </div>
              </div>
              {r.comment && <p className="mt-2 text-[13px] text-muted-foreground">{r.comment}</p>}
              <p className="mt-2 text-[11px] text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
