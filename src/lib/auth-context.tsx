"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export interface UserProfile {
  id: string;
  display_name: string;
  handle: string;
  avatar_url: string | null;
  country: string;
  headline: string | null;
  role: "client" | "pro" | "both";
  is_active: boolean;
  permanently_banned: boolean;
  theme_preference: "light" | "dark" | "system" | null;
  role_preference: "client" | "pro" | null;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, displayName: string, handle: string, role?: "client" | "pro", country?: string, currency?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateThemePreference: (pref: "light" | "dark" | "system") => Promise<void>;
  updateRolePreference: (pref: "client" | "pro" | null) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signIn: async () => ({}),
  signUp: async () => ({}),
  signOut: async () => {},
  refreshProfile: async () => {},
  updateThemePreference: async () => {},
  updateRolePreference: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("id, display_name, handle, avatar_url, country, headline, role, is_active, permanently_banned, theme_preference, role_preference")
      .eq("id", userId)
      .maybeSingle();
    setProfile(data as UserProfile | null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await fetchProfile(session.user.id);
    }
  }, [fetchProfile]);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchProfile(session.user.id);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message };
  };

  const signUp = async (email: string, password: string, displayName: string, handle: string, role: "client" | "pro" = "client", country: string = "IN", currency: string = "INR") => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName, handle, role, country, currency },
      },
    });
    return { error: error?.message };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const updateThemePreference = async (pref: "light" | "dark" | "system") => {
    if (!user) return;
    const { error } = await supabase
      .from("profiles")
      .update({ theme_preference: pref })
      .eq("id", user.id);
    if (!error) {
      setProfile((prev) => prev ? { ...prev, theme_preference: pref } : prev);
    }
  };

  const updateRolePreference = async (pref: "client" | "pro" | null) => {
    if (!user) return;
    const { error } = await supabase
      .from("profiles")
      .update({ role_preference: pref })
      .eq("id", user.id);
    if (!error) {
      setProfile((prev) => prev ? { ...prev, role_preference: pref } : prev);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut, refreshProfile, updateThemePreference, updateRolePreference }}>
      {children}
    </AuthContext.Provider>
  );
}
