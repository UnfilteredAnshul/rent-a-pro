"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { fetchUnreadCount, markAllNotificationsRead } from "@/lib/db";

export default function NotificationBell() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    fetchUnreadCount(user.id).then(setCount);
    const interval = setInterval(() => {
      fetchUnreadCount(user.id).then(setCount);
    }, 30000);
    return () => clearInterval(interval);
  }, [user]);

  if (!user) return null;

  return (
    <button
      type="button"
      onClick={() => router.push("/dashboard/notifications")}
      className="relative flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground ios-pressable"
      style={{ background: "var(--color-muted)" }}
      aria-label={`Notifications${count > 0 ? ` (${count} unread)` : ""}`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
        <path d="M13.73 21a2 2 0 01-3.46 0"/>
      </svg>
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </button>
  );
}
