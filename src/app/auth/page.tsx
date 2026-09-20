"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import DarkModeToggle from "@/components/dark-mode-toggle";

type Step = "credentials" | "role";

export default function AuthPageWrapper() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center"><p className="text-sm text-muted-foreground">Loading...</p></div>}>
      <AuthPage />
    </Suspense>
  );
}

function AuthPage() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [handle, setHandle] = useState("");
  const [role, setRole] = useState<"client" | "pro">("client");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const router = useRouter();

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (mode === "login") {
      const result = await signIn(email, password);
      if (result.error) {
        setError(result.error);
        setLoading(false);
      } else {
        router.push("/browse");
      }
    } else {
      if (!displayName.trim() || !/^[a-z0-9_]{3,20}$/.test(handle)) {
        setError("Display name required, handle must be 3-20 lowercase chars");
        setLoading(false);
        return;
      }
      setStep("role");
      setLoading(false);
    }
  };

  const handleRoleSelect = async (selectedRole: "client" | "pro") => {
    setRole(selectedRole);
    setError("");
    setLoading(true);

    const result = await signUp(email, password, displayName, handle, selectedRole);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      if (selectedRole === "pro") {
        router.push("/browse?tab=pro");
      } else {
        router.push("/browse");
      }
    }
  };

  if (step === "role") {
    return (
      <div className="flex min-h-dvh items-center justify-center px-4 py-12">
        <div className="w-full max-w-md relative">
          <div className="absolute top-0 right-0">
            <DarkModeToggle />
          </div>
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-extrabold tracking-tight" style={{ color: "var(--color-foreground)" }}>
              Rent <span className="text-primary">a</span> Pro
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              How do you want to use Rent a Pro?
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={() => handleRoleSelect("client")}
              disabled={loading}
              className="group flex items-start gap-4 rounded-2xl border-2 border-border p-5 text-left transition-all hover:border-primary ios-pressable"
              style={{ background: "var(--color-card)" }}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="M21 21l-4.35-4.35"/>
                  <path d="M11 8v6M8 11h6"/>
                </svg>
              </div>
              <div className="flex-1">
                <p className="font-display text-[16px] font-bold text-foreground">Hire a Pro</p>
                <p className="mt-1 text-[13px] text-muted-foreground leading-relaxed">
                  Browse elite gamers, compare stats and ratings, book by the hour. Find your perfect teammate.
                </p>
              </div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-1 shrink-0 text-muted-foreground group-hover:text-primary">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            <button
              type="button"
              onClick={() => handleRoleSelect("pro")}
              disabled={loading}
              className="group flex items-start gap-4 rounded-2xl border-2 border-border p-5 text-left transition-all hover:border-primary ios-pressable"
              style={{ background: "var(--color-card)" }}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: "#F59E0B12" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <div className="flex-1">
                <p className="font-display text-[16px] font-bold text-foreground">Become a Pro</p>
                <p className="mt-1 text-[13px] text-muted-foreground leading-relaxed">
                  Offer your skills to other players. Set your rate, accept bookings, build your reputation.
                </p>
              </div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-1 shrink-0 text-muted-foreground group-hover:text-primary">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl bg-danger/10 border border-danger/20 p-3 text-[13px] text-danger">
              {error}
            </div>
          )}

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => { setStep("credentials"); setError(""); }}
              className="text-sm text-muted-foreground ios-pressable"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline mr-1">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm relative">
        <div className="absolute top-0 right-0">
          <DarkModeToggle />
        </div>
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-extrabold tracking-tight" style={{ color: "var(--color-foreground)" }}>
            Rent <span className="text-primary">a</span> Pro
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "login" ? "Sign in to your account" : "Create your account"}
          </p>
        </div>

        <form onSubmit={handleCredentialsSubmit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Arjun Mehta"
                  autoComplete="name"
                  className="w-full ios-input"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                  Handle
                </label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value.toLowerCase())}
                  placeholder="shadowstrike_in"
                  autoComplete="username"
                  className="w-full ios-input"
                  required
                />
                <p className="text-[11px] text-muted-foreground mt-1">3-20 characters, lowercase, numbers, underscores</p>
              </div>
            </>
          )}

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full ios-input"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="w-full ios-input"
              minLength={6}
              required
            />
          </div>

          {error && (
            <div className="rounded-xl bg-danger/10 border border-danger/20 p-3 text-[13px] text-danger">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="ios-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Loading..." : mode === "login" ? "Sign In" : "Continue"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
            className="text-sm text-primary font-medium ios-pressable"
          >
            {mode === "login" ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="text-sm text-muted-foreground ios-pressable"
          >
            Continue as guest
          </button>
        </div>
      </div>
    </div>
  );
}
