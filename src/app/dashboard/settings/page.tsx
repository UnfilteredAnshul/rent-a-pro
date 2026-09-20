"use client";

import { useAuth } from "@/lib/auth-context";

export default function SettingsPage() {
  const { profile, updateThemePreference, updateRolePreference } = useAuth();

  if (!profile) return null;

  const currentTheme = profile.theme_preference ?? "system";
  const currentRole = profile.role_preference;

  const themeOptions = [
    {
      value: "light" as const,
      label: "Light",
      desc: "Always use light mode",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      ),
    },
    {
      value: "dark" as const,
      label: "Dark",
      desc: "Always use dark mode",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
        </svg>
      ),
    },
    {
      value: "system" as const,
      label: "System",
      desc: "Match your device setting",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
      ),
    },
  ];

  const roleOptions = [
    {
      value: null,
      label: "Ask every time",
      desc: "Choose mode each time you visit",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      ),
    },
    {
      value: "client" as const,
      label: "Hire a Pro",
      desc: "Default to browsing and booking",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6M8 11h6"/>
        </svg>
      ),
    },
    {
      value: "pro" as const,
      label: "Become a Pro",
      desc: "Default to managing your profile",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ),
    },
  ];

  return (
    <div className="max-w-lg">
      <h1 className="font-display text-[24px] font-bold tracking-tight" style={{ color: "var(--color-foreground)" }}>
        Settings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Manage your account preferences.
      </p>

      {/* Role Preference */}
      <div className="mt-8">
        <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Default Mode
        </h2>
        <p className="text-[13px] text-muted-foreground mb-4">
          Choose what you want to do by default. Pick Ask every time if you like switching between roles.
        </p>
        <div className="grid grid-cols-3 gap-3">
          {roleOptions.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateRolePreference(opt.value)}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ios-pressable ${
                currentRole === opt.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground/30"
              }`}
              style={{ background: currentRole === opt.value ? undefined : "var(--color-card)" }}
            >
              <div className="text-foreground">{opt.icon}</div>
              <span className="text-[13px] font-semibold text-foreground">{opt.label}</span>
              <span className="text-[11px] text-muted-foreground text-center">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Theme Preference */}
      <div className="mt-10">
        <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Appearance
        </h2>
        <p className="text-[13px] text-muted-foreground mb-4">
          Choose your default theme. When you pick Light or Dark, the toggle disappears. Pick System to keep the toggle.
        </p>
        <div className="grid grid-cols-3 gap-3">
          {themeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateThemePreference(opt.value)}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ios-pressable ${
                currentTheme === opt.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground/30"
              }`}
              style={{ background: currentTheme === opt.value ? undefined : "var(--color-card)" }}
            >
              <div className="text-foreground">{opt.icon}</div>
              <span className="text-[13px] font-semibold text-foreground">{opt.label}</span>
              <span className="text-[11px] text-muted-foreground text-center">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Account Info */}
      <div className="mt-10">
        <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Account
        </h2>
        <div className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-muted-foreground">Handle</span>
            <span className="text-[13px] font-medium text-foreground">@{profile.handle}</span>
          </div>
          <div className="ios-divider my-3" />
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-muted-foreground">Role</span>
            <span className="text-[13px] font-medium text-foreground capitalize">{profile.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
