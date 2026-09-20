"use client";

import { useState } from "react";
import type { GameId } from "@/lib/marketplace-data";
import { CURRENCIES, GAMES, REGIONS } from "@/lib/marketplace-data";
import { useAuth } from "@/lib/auth-context";
import { createProProfile } from "@/lib/db";
import { supabase } from "@/lib/supabase";

interface Draft {
  displayName: string;
  handle: string;
  country: string;
  game: GameId | "";
  inGameName: string;
  rank: string;
  kd: string;
  winRate: string;
  hourlyRate: string;
  currency: string;
  payout: "upi" | "paypal" | "cashapp" | "applepay" | "";
  availableFrom: string;
  availableTo: string;
}

export default function ProOnboarding({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft>({
    displayName: "",
    handle: "",
    country: "IN",
    game: "",
    inGameName: "",
    rank: "",
    kd: "",
    winRate: "",
    hourlyRate: "",
    currency: "INR",
    payout: "",
    availableFrom: "",
    availableTo: "",
  });
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const { user } = useAuth();

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const step1Valid =
    draft.displayName.trim().length > 1 &&
    /^[a-z0-9_]{3,20}$/.test(draft.handle) &&
    draft.country !== "";
  const step2Valid =
    draft.game !== "" && draft.inGameName.trim() !== "" && draft.rank.trim() !== "";
  const step3Valid = Number(draft.hourlyRate) > 0 && draft.payout !== "";
  const canNext = step === 1 ? step1Valid : step === 2 ? step2Valid : step3Valid;

  const stepLabels = ["Identity", "Game Stats", "Rate & Payout"];

  const handleSubmit = async () => {
    if (!user) {
      setSubmitError("Please sign in first to create a pro profile.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      // Wait for the profiles row to exist (trigger may fire async after signup)
      let profileReady = false;
      for (let attempt = 0; attempt < 10; attempt++) {
        const { data } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();
        if (data) { profileReady = true; break; }
        await new Promise((r) => setTimeout(r, 500));
      }
      if (!profileReady) throw new Error("Profile not found after signup. Please try again.");

      // Update profile with display name, handle, country
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          display_name: draft.displayName,
          handle: draft.handle,
          country: draft.country,
          role: "pro",
        })
        .eq("id", user.id);

      if (profileError) throw profileError;

      // Create pro profile (upsert in case one already exists)
      const { error: proError } = await supabase
        .from("pro_profiles")
        .select("id")
        .eq("profile_id", user.id)
        .eq("game_id", draft.game)
        .maybeSingle();

      if (proError) throw proError;

      // Check if one already exists for this game
      const { data: existing } = await supabase
        .from("pro_profiles")
        .select("id")
        .eq("profile_id", user.id)
        .eq("game_id", draft.game)
        .maybeSingle();

      if (existing) {
        // Update existing
        const { error: updateErr } = await supabase
          .from("pro_profiles")
          .update({
            in_game_name: draft.inGameName,
            rank: draft.rank,
            kd: Number(draft.kd) || 0,
            win_rate: Number(draft.winRate) || 0,
            hourly_rate: Number(draft.hourlyRate),
            currency: draft.currency,
            payout_method: draft.payout || null,
            available_from: draft.availableFrom || null,
            available_to: draft.availableTo || null,
          })
          .eq("id", existing.id);
        if (updateErr) throw updateErr;
      } else {
        await createProProfile(user.id, {
          game_id: draft.game as GameId,
          in_game_name: draft.inGameName,
          rank: draft.rank,
          kd: Number(draft.kd) || 0,
          win_rate: Number(draft.winRate) || 0,
          hourly_rate: Number(draft.hourlyRate),
          currency: draft.currency,
          payout_method: draft.payout || undefined,
          available_from: draft.availableFrom || undefined,
          available_to: draft.availableTo || undefined,
        });
      }

      setDone(true);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create profile");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <main className="mx-auto w-full max-w-lg px-6 py-16 text-center">
        <div className="mb-5 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5">
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
        <h1 className="font-display text-2xl font-bold">Profile created</h1>
        <p className="mt-2 text-[14px] text-muted-foreground">
          Your pro profile is now live. Other players can find and book you.
        </p>
        <button type="button" onClick={onBack} className="mt-6 ios-btn-primary px-8">
          Back to Browsing
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-6 pb-28 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 flex items-center gap-1 text-[14px] font-medium text-primary ios-pressable cursor-pointer"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Browse
      </button>

      <h1 className="font-display text-[22px] font-bold tracking-tight text-foreground">Become a Rent a Pro</h1>
      <p className="mt-1 text-[13px] text-muted-foreground">
        Step {step} of 3 · {stepLabels[step - 1]}
      </p>

      {!user && (
        <div className="mt-3 rounded-xl bg-warning/10 border border-warning/20 p-3 text-[13px] text-warning">
          You&apos;re not signed in. Sign in first to create a pro profile.
        </div>
      )}

      <div className="mt-4 flex gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className="h-[3px] flex-1 rounded-full transition-colors"
            style={{ backgroundColor: s <= step ? "#10B981" : "var(--color-border)" }}
          />
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-5">
        {step === 1 && (
          <div className="rounded-xl border border-border" style={{ background: "var(--color-card)" }}>
            <FormField label="Display name">
              <input
                className="ios-input w-full"
                value={draft.displayName}
                onChange={(e) => set({ displayName: e.target.value })}
                placeholder="Arjun Mehta"
                autoComplete="name"
              />
            </FormField>
            <div className="ios-divider" />
            <FormField label="Handle (a–z, 0–9, _)" hint={draft.handle && !/^[a-z0-9_]{3,20}$/.test(draft.handle) ? "3–20 characters, lowercase only" : undefined}>
              <input
                className="ios-input w-full"
                value={draft.handle}
                onChange={(e) => set({ handle: e.target.value.toLowerCase() })}
                placeholder="shadowstrike_in"
                autoComplete="username"
              />
            </FormField>
            <div className="ios-divider" />
            <FormField label="Country">
              <select
                className="ios-input w-full"
                value={draft.country}
                onChange={(e) => set({ country: e.target.value })}
              >
                {REGIONS.map((r) => (
                  <option key={r.code} value={r.code}>{r.label}</option>
                ))}
              </select>
            </FormField>
          </div>
        )}

        {step === 2 && (
          <>
            <div className="rounded-xl border border-border" style={{ background: "var(--color-card)" }}>
              <FormField label="Main game">
                <div className="flex flex-wrap gap-1.5 pb-1">
                  {GAMES.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={draft.game === g.id}
                      onClick={() => set({ game: g.id })}
                      className="relative rounded-lg px-4 py-2 text-[13px] font-semibold cursor-pointer ios-pressable"
                      style={{
                        color: draft.game === g.id ? "#FFFFFF" : "var(--color-muted-foreground)",
                        background: draft.game === g.id ? g.accent : "transparent",
                      }}
                    >
                      {g.shortName}
                    </button>
                  ))}
                </div>
              </FormField>
              <div className="ios-divider" />
              <FormField label="In-game name / ID">
                <input
                  className="ios-input w-full"
                  value={draft.inGameName}
                  onChange={(e) => set({ inGameName: e.target.value })}
                  placeholder="ShadowStrike#4471"
                />
              </FormField>
            </div>

            <div className="rounded-xl border border-border overflow-hidden" style={{ background: "var(--color-card)" }}>
              <div className="grid grid-cols-3 gap-px" style={{ background: "var(--color-border)" }}>
                <FormField label="Rank">
                  <input
                    className="ios-input border-0 bg-transparent rounded-none w-full"
                    value={draft.rank}
                    onChange={(e) => set({ rank: e.target.value })}
                    placeholder="Conqueror"
                  />
                </FormField>
                <FormField label="K/D">
                  <input
                    className="ios-input border-0 bg-transparent rounded-none w-full"
                    inputMode="decimal"
                    value={draft.kd}
                    onChange={(e) => set({ kd: e.target.value })}
                    placeholder="4.5"
                  />
                </FormField>
                <FormField label="Win %">
                  <input
                    className="ios-input border-0 bg-transparent rounded-none w-full"
                    inputMode="numeric"
                    value={draft.winRate}
                    onChange={(e) => set({ winRate: e.target.value })}
                    placeholder="35"
                  />
                </FormField>
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="rounded-xl border border-border overflow-hidden" style={{ background: "var(--color-card)" }}>
              <div className="grid grid-cols-2 gap-px" style={{ background: "var(--color-border)" }}>
                <FormField label="Hourly rate">
                  <input
                    className="ios-input border-0 bg-transparent rounded-none w-full"
                    inputMode="decimal"
                    value={draft.hourlyRate}
                    onChange={(e) => set({ hourlyRate: e.target.value })}
                    placeholder="450"
                  />
                </FormField>
                <FormField label="Currency">
                  <select
                    className="ios-input border-0 bg-transparent rounded-none w-full"
                    value={draft.currency}
                    onChange={(e) => set({ currency: e.target.value })}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                    ))}
                  </select>
                </FormField>
              </div>
            </div>

            <div className="rounded-xl border border-border" style={{ background: "var(--color-card)" }}>
              <FormField label="Payout method (details added later)">
                <div className="grid grid-cols-2 gap-1.5 pb-1 px-1">
                  {([
                    ["upi", "UPI"],
                    ["paypal", "PayPal"],
                    ["cashapp", "Cash App"],
                    ["applepay", "Apple Pay"],
                  ] as const).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={draft.payout === id}
                      onClick={() => set({ payout: id })}
                      className="relative rounded-lg py-2.5 text-[13px] font-semibold cursor-pointer ios-pressable"
                      style={{
                        color: draft.payout === id ? "#FFFFFF" : "var(--color-muted-foreground)",
                        background: draft.payout === id ? "#10B981" : "transparent",
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </FormField>
            </div>

            <div className="rounded-xl border border-border" style={{ background: "var(--color-card)" }}>
              <FormField label="Available hours (optional)">
                <div className="flex items-center gap-3 px-3 pb-3">
                  <input
                    type="time"
                    className="ios-input flex-1"
                    value={draft.availableFrom}
                    onChange={(e) => set({ availableFrom: e.target.value })}
                  />
                  <span className="text-[13px] text-muted-foreground shrink-0">to</span>
                  <input
                    type="time"
                    className="ios-input flex-1"
                    value={draft.availableTo}
                    onChange={(e) => set({ availableTo: e.target.value })}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground px-3 pb-3">Leave empty if available anytime</p>
              </FormField>
            </div>
          </>
        )}
      </div>

      <div className="fixed bottom-0 inset-x-0 z-30 bg-background/90 backdrop-blur-xl border-t border-border p-4 md:static md:border-0 md:bg-transparent md:backdrop-blur-none md:p-0 md:mt-6">
        <div className="mx-auto max-w-xl flex gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex-1 ios-btn-secondary cursor-pointer"
            >
              Back
            </button>
          ) : null}
          <button
            type="button"
            disabled={!canNext || submitting}
            onClick={() => (step === 3 ? handleSubmit() : setStep(step + 1))}
            className="flex-1 ios-btn-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? "Creating..." : step === 3 ? "Create Profile" : "Continue"}
          </button>
        </div>
        {submitError && (
          <div className="mx-auto max-w-xl mt-2 rounded-xl bg-danger/10 border border-danger/20 p-3 text-[13px] text-danger">
            {submitError}
          </div>
        )}
      </div>
    </main>
  );
}

function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 p-3">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
      {hint && <span className="text-[11px] text-danger">{hint}</span>}
    </label>
  );
}
