"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import DarkModeToggle from "@/components/dark-mode-toggle";

const ICONS = {
  overview: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  listings: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
  bookings: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  requests: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z",
  reviews: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z",
  reports: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z",
  appeals: "M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6",
  notifications: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
  settings: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
};

function getNavItems(role: string) {
  const isPro = role === "pro" || role === "both";
  const items = [
    { href: "/dashboard", label: "Overview", icon: ICONS.overview },
  ];

  if (isPro) {
    items.push(
      { href: "/dashboard/listings", label: "My Listings", icon: ICONS.listings },
      { href: "/dashboard/requests", label: "Requests", icon: ICONS.requests },
    );
  }

  items.push(
    { href: "/dashboard/bookings", label: "Bookings", icon: ICONS.bookings },
  );

  if (!isPro) {
    items.push(
      { href: "/dashboard/requests", label: "My Requests", icon: ICONS.requests },
    );
  }

  items.push(
    { href: "/dashboard/reviews", label: "Reviews", icon: ICONS.reviews },
    { href: "/dashboard/reports", label: "Reports", icon: ICONS.reports },
    { href: "/dashboard/appeals", label: "Appeals", icon: ICONS.appeals },
    { href: "/dashboard/notifications", label: "Notifications", icon: ICONS.notifications },
    { href: "/dashboard/settings", label: "Settings", icon: ICONS.settings },
  );

  return items;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="text-sm text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user || !profile) return null;

  const navItems = getNavItems(profile.role);
  const isPro = profile.role === "pro" || profile.role === "both";

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-border" style={{ background: "var(--color-card)" }}>
        <div className="flex flex-1 flex-col pt-5 pb-4 overflow-y-auto">
          <div className="px-4 mb-4">
            <Link href="/browse" className="font-display text-lg font-extrabold tracking-tight" style={{ color: "var(--color-foreground)" }}>
              Rent <span className="text-primary">a</span> Pro
            </Link>
            <p className="mt-1 text-[12px] text-muted-foreground truncate">{profile.display_name}</p>
            <span className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider" style={{ background: isPro ? "#F59E0B18" : "var(--color-muted)", color: isPro ? "#F59E0B" : "var(--color-muted-foreground)" }}>
              {isPro ? "Pro" : "Client"}
            </span>
          </div>
          <div className="px-2 mb-2">
            <Link href="/browse" className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-primary hover:bg-muted ios-pressable">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 19l-7-7 7-7"/>
              </svg>
              Browse Pros
            </Link>
          </div>
          <nav className="flex-1 px-2 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted ios-pressable"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={item.icon}/>
                </svg>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="px-4 mt-4">
            <DarkModeToggle className="w-full !rounded-lg !h-10 justify-start gap-2 px-3" themePreference={profile?.theme_preference} />
          </div>
        </div>
      </aside>

      <main className="flex-1 md:ml-64">
        <div className="md:hidden sticky top-0 z-30 border-b border-border" style={{ background: "var(--color-card)" }}>
          <div className="flex items-center gap-3 px-4 py-3">
            <Link href="/browse" className="shrink-0 flex items-center gap-1 text-primary ios-pressable">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 19l-7-7 7-7"/>
              </svg>
            </Link>
            <Link href="/browse" className="font-display text-lg font-extrabold tracking-tight" style={{ color: "var(--color-foreground)" }}>
              Rent <span className="text-primary">a</span> Pro
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <DarkModeToggle className="!h-8 !w-8" themePreference={profile?.theme_preference} />
              <div className="flex gap-1 overflow-x-auto">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground ios-pressable"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
