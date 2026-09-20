"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DarkModeToggle from "@/components/dark-mode-toggle";
import { useAuth } from "@/lib/auth-context";

const GAMES = [
  { id: "bgmi", name: "BGMI", color: "#F59E0B" },
  { id: "pubgm", name: "PUBGM", color: "#38bdf8" },
  { id: "cs2", name: "CS2", color: "#FB923C" },
  { id: "valorant", name: "VALORANT", color: "#FB7185" },
];

export default function LandingPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const isLoggedIn = !!user;

  useEffect(() => {
    if (!loading && isLoggedIn && profile?.role_preference) {
      if (profile.role_preference === "client") {
        router.push("/browse");
      } else {
        router.push("/browse?tab=pro");
      }
    }
  }, [loading, isLoggedIn, profile, router]);

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-border" style={{ background: "color-mix(in srgb, var(--color-background) 85%, transparent)" }}>
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <span className="font-display text-xl font-extrabold tracking-tight" style={{ color: "var(--color-foreground)" }}>
            Rent <span className="text-primary">a</span> Pro
          </span>
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <>
                <button type="button" onClick={() => router.push("/dashboard")} className="ios-btn-secondary !min-h-[36px] !text-sm px-3 items-center">
                  Dashboard
                </button>
                <DarkModeToggle themePreference={profile?.theme_preference} />
              </>
            ) : (
              <>
                <button type="button" onClick={() => router.push("/browse")} className="ios-btn-secondary !min-h-[36px] !text-sm px-3 items-center">
                  Browse Pros
                </button>
                <DarkModeToggle themePreference={null} />
                <button type="button" onClick={() => router.push("/auth?mode=login")} className="ios-btn-secondary !min-h-[36px] !text-sm px-3">
                  Sign In
                </button>
                <button type="button" onClick={() => router.push("/auth?mode=signup")} className="ios-btn-primary !min-h-[36px] !text-sm px-4">
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          {isLoggedIn ? (
            <>
              <h1 className="font-display text-[36px] font-extrabold leading-[1.1] tracking-tight sm:text-[48px]" style={{ color: "var(--color-foreground)" }}>
                Welcome back, {profile?.display_name?.split(" ")[0] || "there"}
              </h1>
              <p className="mt-4 text-[16px] text-muted-foreground leading-relaxed max-w-lg mx-auto sm:text-[18px]">
                What would you like to do today?
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => router.push("/browse")}
                  className="w-full sm:w-auto group relative rounded-2xl border-2 border-border p-6 sm:p-8 text-left transition-all hover:border-primary ios-pressable"
                  style={{ background: "var(--color-card)" }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-3">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6M8 11h6"/>
                    </svg>
                  </div>
                  <p className="font-display text-[18px] font-bold text-foreground">Hire a Pro</p>
                  <p className="mt-1 text-[13px] text-muted-foreground">Browse elite gamers and book sessions</p>
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/browse?tab=pro")}
                  className="w-full sm:w-auto group relative rounded-2xl border-2 border-border p-6 sm:p-8 text-left transition-all hover:border-primary ios-pressable"
                  style={{ background: "var(--color-card)" }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl mb-3" style={{ backgroundColor: "#F59E0B12" }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                  </div>
                  <p className="font-display text-[18px] font-bold text-foreground">Become a Pro</p>
                  <p className="mt-1 text-[13px] text-muted-foreground">Set your rate and start earning</p>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-[12px] font-semibold text-muted-foreground mb-6" style={{ background: "var(--color-card)" }}>
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                Live now — {6} pros online
              </div>
              <h1 className="font-display text-[40px] font-extrabold leading-[1.1] tracking-tight sm:text-[56px]" style={{ color: "var(--color-foreground)" }}>
                Level Up<br />
                <span className="text-primary">Your Game</span>
              </h1>
              <p className="mt-5 text-[16px] text-muted-foreground leading-relaxed max-w-lg mx-auto sm:text-[18px]">
                Connect with elite pro gamers across BGMI, PUBGM, CS2, and Valorant.
                Book hourly sessions, push ranks, and dominate.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button type="button" onClick={() => router.push("/auth")} className="w-full sm:w-auto ios-btn-primary px-8 py-3 text-[15px]">
                  Hire a Pro
                </button>
                <button type="button" onClick={() => router.push("/auth")} className="w-full sm:w-auto ios-btn-secondary px-8 py-3 text-[15px]">
                  Become a Pro
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-16 sm:px-6" style={{ background: "var(--color-muted)" }}>
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-[24px] font-bold tracking-tight text-center sm:text-[30px]" style={{ color: "var(--color-foreground)" }}>
            How It Works
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              { step: "01", title: "Browse & Choose", desc: "Explore pro profiles. Compare stats, ratings, ranks, and hourly rates across four major games." },
              { step: "02", title: "Book a Session", desc: "Request a session with your chosen pro. Pick the hours, confirm the rate, and you're set." },
              { step: "03", title: "Level Up", desc: "Play together, get coaching, push ranks. Pay only after the session is complete." },
            ].map((s) => (
              <div key={s.step} className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-display text-[18px] font-bold text-primary">
                  {s.step}
                </div>
                <h3 className="mt-4 text-[16px] font-bold text-foreground">{s.title}</h3>
                <p className="mt-2 text-[14px] text-muted-foreground leading-relaxed max-w-xs">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two Paths */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-[24px] font-bold tracking-tight text-center sm:text-[30px]" style={{ color: "var(--color-foreground)" }}>
            Two Ways to Play
          </h2>
          <p className="mt-3 text-center text-[15px] text-muted-foreground max-w-lg mx-auto">
            Whether you want to hire or get hired — we&apos;ve got you covered.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Hire a Pro */}
            <div className="relative rounded-2xl border-2 border-border p-6 sm:p-8 transition-all hover:border-primary" style={{ background: "var(--color-card)" }}>
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="M21 21l-4.35-4.35"/>
                  <path d="M11 8v6M8 11h6"/>
                </svg>
              </div>
              <h3 className="mt-4 font-display text-[20px] font-bold text-foreground">Hire a Pro</h3>
              <p className="mt-2 text-[14px] text-muted-foreground leading-relaxed">
                Need help pushing rank? Want a skilled teammate for your next session? Browse verified pro gamers, compare their stats and ratings, and book by the hour.
              </p>
              <ul className="mt-4 space-y-2">
                {["Browse pros by game, rank, and price", "Real-time stats and ratings", "Pay only after session completes", "Cancel anytime before acceptance"].map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] text-muted-foreground">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" className="mt-0.5 shrink-0">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => router.push("/auth")} className="mt-6 w-full ios-btn-primary text-[14px]">
                Start Hiring
              </button>
            </div>

            {/* Become a Pro */}
            <div className="relative rounded-2xl border-2 border-border p-6 sm:p-8 transition-all hover:border-primary" style={{ background: "var(--color-card)" }}>
              <div className="flex h-14 w-14 items-center justify-center rounded-xl" style={{ backgroundColor: "#F59E0B12" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <h3 className="mt-4 font-display text-[20px] font-bold text-foreground">Become a Pro</h3>
              <p className="mt-2 text-[14px] text-muted-foreground leading-relaxed">
                Got the skills? List yourself, set your rate, and start getting booked. Build your reputation, earn money, and play on your own schedule.
              </p>
              <ul className="mt-4 space-y-2">
                {["Set your own hourly rate", "Work on your own schedule", "Build reputation through reviews", "Get paid for every session"].map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] text-muted-foreground">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2.5" className="mt-0.5 shrink-0">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => router.push("/auth")} className="mt-6 w-full ios-btn-secondary text-[14px]">
                Start Earning
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 py-12 sm:px-6" style={{ background: "var(--color-muted)" }}>
        <div className="mx-auto max-w-5xl grid grid-cols-2 gap-6 sm:grid-cols-4">
          {[
            { value: "6+", label: "Active Pros" },
            { value: "800+", label: "Contracts Done" },
            { value: "4.7", label: "Avg Rating" },
            { value: "4", label: "Games Supported" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display text-[28px] font-bold text-primary">{s.value}</p>
              <p className="mt-1 text-[13px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Games */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="font-display text-[24px] font-bold tracking-tight sm:text-[30px]" style={{ color: "var(--color-foreground)" }}>
            Supported Games
          </h2>
          <p className="mt-3 text-[15px] text-muted-foreground">
            Find pros across the games you play.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {GAMES.map((g) => (
              <div key={g.id} className="flex items-center gap-3 rounded-xl border border-border px-5 py-3" style={{ background: "var(--color-card)" }}>
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: g.color }} />
                <span className="text-[15px] font-bold text-foreground">{g.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 sm:px-6" style={{ background: "var(--color-muted)" }}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-[28px] font-bold tracking-tight sm:text-[34px]" style={{ color: "var(--color-foreground)" }}>
            Ready to Get Started?
          </h2>
          <p className="mt-3 text-[15px] text-muted-foreground">
            Join the community. Hire pros or become one.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button type="button" onClick={() => router.push("/auth")} className="w-full sm:w-auto ios-btn-primary px-8 py-3 text-[15px]">
              Sign Up Free
            </button>
            <Link href="/browse" className="w-full sm:w-auto ios-btn-secondary px-8 py-3 text-[15px]">
              Browse Pros
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <span className="font-display text-sm font-bold" style={{ color: "var(--color-foreground)" }}>
            Rent <span className="text-primary">a</span> Pro
          </span>
          <p className="text-[12px] text-muted-foreground">
            &copy; {new Date().getFullYear()} Rent a Pro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
