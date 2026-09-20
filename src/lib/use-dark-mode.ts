"use client";

import { useCallback, useEffect, useState } from "react";

export function useDarkMode() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("rap-dark");
    if (saved !== null) {
      setDark(saved === "true");
    } else {
      setDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("rap-dark", String(dark));
  }, [dark, mounted]);

  const toggle = useCallback(() => setDark((d) => !d), []);

  return { dark, toggle, mounted };
}
