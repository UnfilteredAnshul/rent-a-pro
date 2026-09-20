"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchNotifications, markNotificationRead, markAllNotificationsRead, type NotificationRow } from "@/lib/db";
import Link from "next/link";

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!user) return;
    fetchNotifications(user.id).then((rows) => {
      setNotifications(rows);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [user]);

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    load();
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    await markAllNotificationsRead(user.id);
    load();
  };

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unread > 0 ? `${unread} unread` : "All caught up"}
          </p>
        </div>
        {unread > 0 && (
          <button type="button" onClick={handleMarkAllRead} className="ios-btn-secondary text-sm px-4">
            Mark all read
          </button>
        )}
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : notifications.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center" style={{ background: "var(--color-card)" }}>
          <p className="text-sm text-muted-foreground">No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-1">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && handleMarkRead(n.id)}
              className={`rounded-xl border border-border p-4 cursor-pointer ios-pressable ${!n.read ? "bg-primary/5" : ""}`}
              style={n.read ? { background: "var(--color-card)" } : undefined}
            >
              <div className="flex items-start gap-3">
                {!n.read && <div className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className={`text-[14px] ${!n.read ? "font-semibold" : "font-medium"} text-foreground`}>{n.title}</p>
                  {n.body && <p className="mt-0.5 text-[13px] text-muted-foreground">{n.body}</p>}
                  <p className="mt-1 text-[11px] text-muted-foreground">{new Date(n.created_at).toLocaleDateString()}</p>
                </div>
                {n.link && (
                  <Link href={n.link} className="shrink-0 text-primary text-[12px] font-medium ios-pressable" onClick={(e) => e.stopPropagation()}>
                    View
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
