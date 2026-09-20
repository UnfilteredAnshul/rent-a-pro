"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Filters, { type FilterState } from "@/components/filters";
import ProCard from "@/components/pro-card";
import ProDialog from "@/components/pro-dialog";
import ProOnboarding from "@/components/pro-onboarding";
import type { ProListing, GameId } from "@/lib/marketplace-data";
import { GAMES } from "@/lib/marketplace-data";
import { fetchPros, type ProListingRow } from "@/lib/db";
import { useAuth } from "@/lib/auth-context";
import { useDarkMode } from "@/lib/use-dark-mode";
import DarkModeToggle from "@/components/dark-mode-toggle";
import NotificationBell from "@/components/notification-bell";

type Tab = "browse" | "pro";

function isTabActive(current: Tab, target: Tab): boolean {
  return current === target;
}

export default function Marketplace() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "pro" ? "pro" : "browse";
  const { user, profile, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const { dark } = useDarkMode();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [filters, setFilters] = useState<FilterState>({
    game: "all",
    region: profile?.country ?? "IN",
    maxRate: 5000,
    minRating: 0,
    minContracts: 0,
    sort: "rating",
  });
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ProListing | null>(null);
  const [pros, setPros] = useState<ProListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    fetchPros().then((rows) => {
      setPros(rows as ProListing[]);
      setLoading(false);
    });
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const userCountry = profile?.country ?? "IN";
    const filtered = pros.filter((p) => {
      if (filters.game !== "all" && p.game !== filters.game) return false;
      if (filters.region !== "any" && p.country !== filters.region) return false;
      if (p.hourlyRate > filters.maxRate) return false;
      if (p.rating < filters.minRating) return false;
      if (p.contractsCompleted < filters.minContracts) return false;
      const game = GAMES.find((g) => g.id === p.game);
      if (game?.restrictedTo && game.restrictedTo !== userCountry) return false;
      if (q && !`${p.displayName} ${p.handle} ${p.headline}`.toLowerCase().includes(q))
        return false;
      return true;
    });
    const sorted = [...filtered];
    if (filters.sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (filters.sort === "priceAsc") sorted.sort((a, b) => a.hourlyRate - b.hourlyRate);
    if (filters.sort === "priceDesc") sorted.sort((a, b) => b.hourlyRate - a.hourlyRate);
    if (filters.sort === "contracts")
      sorted.sort((a, b) => b.contractsCompleted - a.contractsCompleted);
    return sorted;
  }, [filters, query, pros]);

  if (tab === "pro") {
    return <ProOnboarding onBack={() => setTab("browse")} />;
  }

  return (
    <div className="flex min-h-dvh flex-col pb-[72px] md:pb-0">
      <header className="sticky top-0 z-30 border-b border-border" style={{ background: "color-mix(in srgb, var(--color-background) 85%, transparent)" }}>
        <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <span className="font-display text-xl font-extrabold tracking-tight" style={{ color: "var(--color-foreground)" }}>
            Rent <span className="text-primary">a</span> Pro
          </span>
          <div className="flex items-center gap-2 ml-auto">
            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <NotificationBell />
                <Link href="/dashboard" className="ios-btn-secondary !min-h-[36px] !text-sm px-3">
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="ios-btn-secondary !min-h-[36px] !text-sm px-3"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => router.push("/auth")}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground ios-pressable md:h-auto md:w-auto md:rounded-lg md:px-4 md:text-sm md:font-semibold md:ios-btn-primary"
                style={undefined}
                aria-label="Sign in"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="md:hidden">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <span className="hidden md:inline">Sign In</span>
              </button>
            )}
            <DarkModeToggle themePreference={profile?.theme_preference} />
            <div className="hidden md:block">
              <DesktopTabToggle tab={tab} setTab={setTab} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 sm:px-6">
        <h1 className="font-display text-[28px] font-bold tracking-tight sm:text-[34px]" style={{ color: "var(--color-foreground)" }}>
          Find your next teammate.
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {loading ? "Loading pros..." : `${pros.length} pros available`}
        </p>

        <div className="relative mt-5">
          <SearchIcon />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pros, games, or styles"
            aria-label="Search pros"
            className="w-full ios-input !pl-12 pr-10"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground ios-pressable"
              style={{ background: "var(--color-muted)" }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M9 3L3 9M3 3l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          )}
        </div>

        <div className="mt-4">
          <Filters value={filters} onChange={setFilters} />
        </div>

        {results.length === 0 ? (
          <EmptyState onReset={() => { setFilters({ game: "all", region: profile?.country ?? "IN", maxRate: 5000, minRating: 0, minContracts: 0, sort: "rating" }); setQuery(""); }} />
        ) : (
          <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 pb-8">
            {results.map((p) => (
              <li key={p.id}>
                <ProCard pro={p} onOpen={setSelected} />
              </li>
            ))}
          </ul>
        )}
      </main>

      <nav
        aria-label="Primary"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-border md:hidden"
        style={{ background: "color-mix(in srgb, var(--color-background) 90%, transparent)" }}
      >
        <div className="grid grid-cols-3 max-w-lg mx-auto">
          <TabItem
            label="Browse"
            active={isTabActive(tab, "browse")}
            onClick={() => setTab("browse")}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill={isTabActive(tab, "browse") ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="7"/>
                <path d="M21 21l-4.35-4.35" strokeLinecap="round"/>
              </svg>
            }
          />
          <DarkModeToggle className="!rounded-none flex flex-col items-center justify-center gap-0.5 py-2" themePreference={profile?.theme_preference} />
          <TabItem
            label="Become a Pro"
            active={isTabActive(tab, "pro")}
            onClick={() => setTab("pro")}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill={isTabActive(tab, "pro") ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            }
          />
        </div>
      </nav>

      <ProDialog
        pro={selected}
        userRegionCode={filters.region}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7"/>
      <path d="M21 21l-4.35-4.35" strokeLinecap="round"/>
    </svg>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="mt-12 flex flex-col items-center text-center px-6">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground">
          <circle cx="11" cy="11" r="7"/>
          <path d="M21 21l-4.35-4.35" strokeLinecap="round"/>
        </svg>
      </div>
      <p className="font-semibold text-foreground">No pros match</p>
      <p className="mt-1 text-sm text-muted-foreground max-w-xs">
        Try widening your rate range or clearing the region filter.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 ios-btn-primary px-6 text-sm"
      >
        Reset Filters
      </button>
    </div>
  );
}

function DesktopTabToggle({
  tab,
  setTab,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
}) {
  return (
    <div className="flex rounded-xl p-1" role="tablist" aria-label="Mode" style={{ background: "var(--color-muted)" }}>
      {([
        ["browse", "Browse"],
        ["pro", "Become a Pro"],
      ] as const).map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => setTab(id)}
          className="relative rounded-lg px-5 py-2 text-sm font-semibold transition-all"
          style={{
            color: tab === id ? "#10B981" : "var(--color-muted-foreground)",
            background: tab === id ? "var(--color-card)" : "transparent",
            boxShadow: tab === id ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function TabItem({
  label,
  active,
  onClick,
  icon,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className="flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer ios-pressable"
      style={{ color: active ? "#10B981" : "var(--color-muted-foreground)" }}
    >
      {icon}
      <span className="text-[10px] font-semibold tracking-wide">{label}</span>
    </button>
  );
}
