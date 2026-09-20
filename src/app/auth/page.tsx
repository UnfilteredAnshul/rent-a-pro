"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { REGIONS, CURRENCIES } from "@/lib/marketplace-data";
import DarkModeToggle from "@/components/dark-mode-toggle";

type Step = "credentials" | "role" | "check-email";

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
  const [country, setCountry] = useState("IN");
  const [currency, setCurrency] = useState("INR");
  const [role, setRole] = useState<"client" | "pro">("client");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const { signIn, signUp } = useAuth();
  const router = useRouter();

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (mode === "login") {
      let loginEmail = email;

      if (!email.includes("@")) {
        const sanitizedHandle = email.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
        if (sanitizedHandle.length < 3 || sanitizedHandle.length > 20) {
          setError("Enter a valid email or handle");
          setLoading(false);
          return;
        }
        const { data: rpcData, error: rpcError } = await supabase.rpc("lookup_email_by_handle", {
          p_handle: sanitizedHandle,
        });
        if (rpcError || !rpcData) {
          setError("No account found with that handle");
          setLoading(false);
          return;
        }
        loginEmail = rpcData as string;
      }

      const result = await signIn(loginEmail, password);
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

    const result = await signUp(email, password, displayName, handle, selectedRole, country, currency);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      setRegisteredEmail(email);
      setStep("check-email");
      setLoading(false);
    }
  };

  if (step === "check-email") {
    return (
      <div className="flex min-h-dvh items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm text-center">
          <div className="mb-5 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
            </div>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight" style={{ color: "var(--color-foreground)" }}>
            Check your email
          </h1>
          <p className="mt-3 text-[14px] text-muted-foreground leading-relaxed">
            We sent a confirmation link to<br />
            <span className="font-semibold text-foreground">{registeredEmail}</span>
          </p>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Click the link in the email to confirm your account, then come back and sign in.
          </p>
          <button
            type="button"
            onClick={() => { setStep("credentials"); setMode("login"); setError(""); setEmail(registeredEmail); }}
            className="mt-8 ios-btn-primary px-8"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  if (step === "role") {
    return (
      <div className="flex min-h-dvh items-center justify-center px-4 py-12">
        <div className="w-full max-w-md relative">
          <div className="absolute top-0 right-0">
            <DarkModeToggle themePreference={null} />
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
          <DarkModeToggle themePreference={null} />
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Country
                  </label>
                  <select
                    value={country}
                    onChange={(e) => {
                      const c = e.target.value;
                      setCountry(c);
                      if (c === "IN") setCurrency("INR");
                      else if (c === "US" || c === "GB") setCurrency("USD");
                      else if (c === "DE") setCurrency("EUR");
                      else if (c === "JP") setCurrency("JPY");
                      else if (c === "BR") setCurrency("BRL");
                    }}
                    className="w-full ios-input"
                  >
                    {REGIONS.map((r) => (
                      <option key={r.code} value={r.code}>{r.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full ios-input"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
              Email or Username
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com or @handle"
              autoComplete="username"
              className="w-full ios-input"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                className="w-full ios-input !pr-10"
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground ios-pressable"
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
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
            onClick={async () => {
              setError("");
              setLoading(true);
              const result = await signIn("guest@rapdemo.com", "guest1234");
              if (result.error) {
                setError(result.error);
                setLoading(false);
              } else {
                router.push("/browse");
              }
            }}
            disabled={loading}
            className="text-sm text-muted-foreground ios-pressable disabled:opacity-50"
          >
            Continue as guest
          </button>
        </div>
      </div>
    </div>
  );
}
