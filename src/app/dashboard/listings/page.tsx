"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchProListings, createProProfile, updateProProfile, deleteProProfile, type DbProProfile } from "@/lib/db";
import { GAMES, CURRENCIES, type GameId } from "@/lib/marketplace-data";

export default function ListingsPage() {
  const { user, profile } = useAuth();
  const [listings, setListings] = useState<DbProProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    game_id: "" as GameId | "",
    in_game_name: "",
    rank: "",
    kd: "",
    win_rate: "",
    hourly_rate: "",
    currency: "INR",
    payout_method: "" as "upi" | "paypal" | "cashapp" | "applepay" | "",
    available_from: "",
    available_to: "",
  });

  const isPro = profile?.role === "pro" || profile?.role === "both";

  useEffect(() => {
    if (!user || !isPro) return;
    loadListings();
  }, [user, isPro]);

  const loadListings = async () => {
    if (!user) return;
    setLoading(true);
    const data = await fetchProListings(user.id);
    setListings(data);
    setLoading(false);
  };

  const resetForm = () => {
    setForm({ game_id: "", in_game_name: "", rank: "", kd: "", win_rate: "", hourly_rate: "", currency: "INR", payout_method: "", available_from: "", available_to: "" });
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const startEdit = (listing: DbProProfile) => {
    setForm({
      game_id: listing.game_id,
      in_game_name: listing.in_game_name,
      rank: listing.rank,
      kd: String(listing.kd),
      win_rate: String(listing.win_rate),
      hourly_rate: String(listing.hourly_rate),
      currency: listing.currency,
      payout_method: (listing.payout_method as "upi" | "paypal" | "cashapp" | "applepay") || "",
      available_from: listing.available_from ?? "",
      available_to: listing.available_to ?? "",
    });
    setEditingId(listing.id);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!user) return;
    setError("");

    if (!form.game_id || !form.in_game_name.trim() || !form.rank.trim() || !form.hourly_rate) {
      setError("Fill in all required fields");
      return;
    }

    try {
      if (editingId) {
        await updateProProfile(editingId, {
          in_game_name: form.in_game_name,
          rank: form.rank,
          kd: Number(form.kd) || 0,
          win_rate: Number(form.win_rate) || 0,
          hourly_rate: Number(form.hourly_rate),
          currency: form.currency,
          payout_method: form.payout_method || null,
          available_from: form.available_from || null,
          available_to: form.available_to || null,
        });
      } else {
        await createProProfile(user.id, {
          game_id: form.game_id as GameId,
          in_game_name: form.in_game_name,
          rank: form.rank,
          kd: Number(form.kd) || 0,
          win_rate: Number(form.win_rate) || 0,
          hourly_rate: Number(form.hourly_rate),
          currency: form.currency,
          payout_method: form.payout_method || undefined,
          available_from: form.available_from || undefined,
          available_to: form.available_to || undefined,
        });
      }
      resetForm();
      loadListings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save listing");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this listing?")) return;
    try {
      await deleteProProfile(id);
      loadListings();
    } catch {
      setError("Failed to delete listing");
    }
  };

  if (!isPro) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <p className="text-muted-foreground">Listings are only available for Pro accounts.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">My Listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your game profiles and rates</p>
        </div>
        <button
          type="button"
          onClick={() => { resetForm(); setShowForm(true); }}
          className="ios-btn-primary text-sm px-4"
        >
          + Add Listing
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-danger/10 border border-danger/20 p-3 text-[13px] text-danger">{error}</div>
      )}

      {showForm && (
        <div className="mb-6 rounded-2xl border border-border p-5" style={{ background: "var(--color-card)" }}>
          <h2 className="font-display text-[16px] font-bold text-foreground mb-4">
            {editingId ? "Edit Listing" : "New Listing"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Game *</label>
              <select
                className="ios-input w-full"
                value={form.game_id}
                onChange={(e) => setForm({ ...form, game_id: e.target.value as GameId })}
                disabled={!!editingId}
              >
                <option value="">Select game</option>
                {GAMES.map((g) => (
                  <option key={g.id} value={g.id}>{g.shortName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">In-Game Name *</label>
              <input
                className="ios-input w-full"
                value={form.in_game_name}
                onChange={(e) => setForm({ ...form, in_game_name: e.target.value })}
                placeholder="Your in-game name"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Rank *</label>
              <input
                className="ios-input w-full"
                value={form.rank}
                onChange={(e) => setForm({ ...form, rank: e.target.value })}
                placeholder="Conqueror"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">K/D</label>
                <input
                  className="ios-input w-full"
                  inputMode="decimal"
                  value={form.kd}
                  onChange={(e) => setForm({ ...form, kd: e.target.value })}
                  placeholder="4.5"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Win %</label>
                <input
                  className="ios-input w-full"
                  inputMode="decimal"
                  value={form.win_rate}
                  onChange={(e) => setForm({ ...form, win_rate: e.target.value })}
                  placeholder="22"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Hourly Rate *</label>
                <input
                  className="ios-input w-full"
                  inputMode="decimal"
                  value={form.hourly_rate}
                  onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })}
                  placeholder="500"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Currency</label>
                <select
                  className="ios-input w-full"
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.code}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Payout Method</label>
              <select
                className="ios-input w-full"
                value={form.payout_method}
                onChange={(e) => setForm({ ...form, payout_method: e.target.value as typeof form.payout_method })}
              >
                <option value="">Select</option>
                <option value="upi">UPI</option>
                <option value="paypal">PayPal</option>
                <option value="cashapp">Cash App</option>
                <option value="applepay">Apple Pay</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Available Hours</label>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <input
                    type="time"
                    className="ios-input w-full"
                    value={form.available_from}
                    onChange={(e) => setForm({ ...form, available_from: e.target.value })}
                  />
                </div>
                <span className="text-[13px] text-muted-foreground shrink-0">to</span>
                <div className="flex-1">
                  <input
                    type="time"
                    className="ios-input w-full"
                    value={form.available_to}
                    onChange={(e) => setForm({ ...form, available_to: e.target.value })}
                  />
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">Leave empty if available anytime</p>
            </div>
          </div>

          <div className="flex gap-3 mt-5">
            <button type="button" onClick={handleSubmit} className="ios-btn-primary text-sm px-6">
              {editingId ? "Save Changes" : "Create Listing"}
            </button>
            <button type="button" onClick={resetForm} className="ios-btn-secondary text-sm px-6">
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : listings.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center" style={{ background: "var(--color-card)" }}>
          <p className="text-sm text-muted-foreground">No listings yet. Add your first game profile to start getting bookings.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => {
            const game = GAMES.find((g) => g.id === listing.game_id);
            return (
              <div key={listing.id} className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: game?.accent ?? "#10B981", color: "#fff" }}>
                        {game?.shortName ?? listing.game_id}
                      </span>
                      <span className="text-[13px] font-semibold text-foreground">{listing.in_game_name}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground mt-1">
                      <span>Rank: <span className="font-medium text-foreground">{listing.rank}</span></span>
                      <span>K/D: <span className="font-medium text-foreground">{listing.kd}</span></span>
                      <span>Win: <span className="font-medium text-foreground">{listing.win_rate}%</span></span>
                      <span>Rating: <span className="font-medium text-foreground">{listing.rating}</span></span>
                      <span>{listing.reviews_count} reviews</span>
                      <span>{listing.contracts_completed} completed</span>
                    </div>
                    {listing.available_from && listing.available_to && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-[12px] text-muted-foreground">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
                        </svg>
                        Available {formatTime(listing.available_from)} – {formatTime(listing.available_to)}
                      </div>
                    )}
                    {!listing.available_from && !listing.available_to && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-[12px] text-muted-foreground">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
                        </svg>
                        Available anytime
                      </div>
                    )}
                    <p className="text-[14px] font-bold text-primary mt-2">
                      {listing.currency === "INR" ? "₹" : listing.currency === "EUR" ? "€" : listing.currency === "JPY" ? "¥" : "$"}
                      {Number(listing.hourly_rate).toLocaleString()}/hr
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(listing)}
                      className="rounded-lg px-3 py-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted ios-pressable"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(listing.id)}
                      className="rounded-lg px-3 py-1.5 text-[12px] font-medium text-danger hover:bg-danger/10 ios-pressable"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
}
