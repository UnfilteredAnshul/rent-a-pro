"use client";

import { useEffect, useRef, useState } from "react";
import type { ProListing } from "@/lib/marketplace-data";
import { formatRate, gameById } from "@/lib/marketplace-data";
import { useAuth } from "@/lib/auth-context";
import { createBooking } from "@/lib/db";

export default function ProDialog({
  pro,
  userRegionCode,
  onClose,
}: {
  pro: ProListing | null;
  userRegionCode: string;
  onClose: () => void;
}) {
  const [hours, setHours] = useState(2);
  const [dragY, setDragY] = useState(0);
  const startY = useRef(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [booking, setBooking] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    if (!pro) { setDragY(0); return; }
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pro, onClose]);

  useEffect(() => {
    if (!pro) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [pro]);

  if (!pro) return null;

  const game = gameById(pro.game);
  const mismatch = userRegionCode !== "any" && userRegionCode !== pro.country;
  const total = pro.hourlyRate * hours;
  const offset = Math.max(0, dragY);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="absolute inset-0 bg-black/40" />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pro-dialog-title"
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[20px] sm:rounded-[20px] border border-border"
        style={{ background: "var(--color-card)", transform: `translateY(${offset}px)`, transition: dragY === 0 ? "transform 200ms ease" : "none" }}
        onTouchStart={(e) => { startY.current = e.touches[0].clientY; }}
        onTouchMove={(e) => {
          const delta = e.touches[0].clientY - startY.current;
          if (delta > 0) setDragY(delta);
        }}
        onTouchEnd={() => {
          if (dragY > 120) onClose();
          else setDragY(0);
        }}
      >
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-border" />
        </div>

        <div className="px-5 pb-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: `${game.accent}12`, color: game.accent }}
                >
                  {game.shortName}
                </span>
                <span className="text-[12px] text-muted-foreground truncate">Pro profile</span>
              </div>
              <h2 id="pro-dialog-title" className="mt-2 text-[20px] font-bold text-foreground leading-tight">
                {pro.displayName}
              </h2>
              <p className="text-[14px] text-muted-foreground">@{pro.handle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground ios-pressable"
              style={{ background: "var(--color-muted)" }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M11 3L3 11M3 3l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          {mismatch ? (
            <div role="alert" className="mt-4 rounded-xl bg-warning/10 border border-warning/20 p-3.5">
              <div className="flex items-start gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" className="mt-0.5 shrink-0">
                  <path d="M12 9v4m0 4h.01M10.29 3.86l-8.6 14.86A1 1 0 002.54 20h17.92a1 1 0 00.85-1.28l-8.6-14.86a1 1 0 00-1.72 0z" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <div>
                  <p className="text-[13px] font-semibold text-warning">Server mismatch</p>
                  <p className="mt-0.5 text-[12px] text-muted-foreground leading-relaxed">
                    This pro plays on {game.servers.join(", ")} servers. You may face latency issues.
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-4 gap-2">
            <StatCell label="Rank" value={pro.rank} />
            <StatCell label="K/D" value={pro.kd.toFixed(2)} />
            <StatCell label="Win Rate" value={`${pro.winRate}%`} />
            <StatCell label="Rating" value={`★ ${pro.rating.toFixed(1)}`} />
          </div>

          <p className="mt-3.5 text-[14px] text-muted-foreground leading-relaxed">
            {pro.headline}
          </p>

          <div className="ios-divider mt-4" />

          <div className="mt-4 rounded-xl p-4" style={{ background: "var(--color-muted)" }}>
            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Session length
                </span>
                <span className="text-[13px] font-semibold text-primary">{hours} hr</span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full accent-primary"
                aria-valuetext={`${hours} hours`}
              />
            </label>

            <div className="ios-divider mt-3" />

            <div className="mt-3 flex items-center justify-between">
              <span className="text-[13px] text-muted-foreground">
                {hours}h × {formatRate(pro)}
              </span>
              <span className="text-[20px] font-bold text-foreground">
                {pro.currency === "INR" ? "₹" : pro.currency === "EUR" ? "€" : "$"}
                {total.toLocaleString()}
              </span>
            </div>

            {bookingDone ? (
              <div className="mt-4 rounded-xl bg-primary/10 border border-primary/20 p-4 text-center">
                <p className="text-[14px] font-semibold text-primary">Booking request sent!</p>
                <p className="mt-1 text-[12px] text-muted-foreground">The pro will review and accept your request.</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-3 ios-btn-primary px-6 text-sm"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled={booking}
                  onClick={async () => {
                    if (!user) {
                      setBookingError("Please sign in to book a session.");
                      return;
                    }
                    setBooking(true);
                    setBookingError("");
                    try {
                      await createBooking(user.id, pro.id, {
                        hours,
                        rate_at_booking: pro.hourlyRate,
                        total,
                        currency: pro.currency,
                      });
                      setBookingDone(true);
                    } catch (err: unknown) {
                      setBookingError(err instanceof Error ? err.message : "Failed to create booking");
                    } finally {
                      setBooking(false);
                    }
                  }}
                  className="mt-4 w-full ios-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {booking ? "Sending..." : "Request Booking"}
                </button>
                <p className="mt-2 text-center text-[11px] text-muted-foreground">
                  {user ? "Nothing is charged until the pro accepts." : "Sign in to book a session."}
                </p>
                {bookingError && (
                  <p className="mt-2 text-center text-[12px] text-danger">{bookingError}</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl py-2.5 px-1" style={{ background: "var(--color-muted)" }}>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="mt-0.5 text-[13px] font-bold text-foreground">{value}</span>
    </div>
  );
}
