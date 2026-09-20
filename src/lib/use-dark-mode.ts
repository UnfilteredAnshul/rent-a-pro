"use client";

import { useCallback, useEffect, useState } from "react";

type ThemePref = "light" | "dark" | "system" | null;

export function useDarkMode(themePreference?: ThemePref) {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (themePreference === "light") {
      setDark(false);
    } else if (themePreference === "dark") {
      setDark(true);
    } else {
      const saved = localStorage.getItem("rap-dark");
      if (saved !== null) {
        setDark(saved === "true");
      } else {
        setDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
      }
    }
    setMounted(true);
  }, [themePreference]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("rap-dark", String(dark));
  }, [dark, mounted]);

  const toggle = useCallback(() => setDark((d) => !d), []);

  const isLocked = themePreference === "light" || themePreference === "dark";

  return { dark, toggle, mounted, isLocked };
}
