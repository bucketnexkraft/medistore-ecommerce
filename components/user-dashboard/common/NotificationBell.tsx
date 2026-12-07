"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiFetch } from "@/lib/api-client";
import { extractApiError, getAuthHeaders } from "@/lib/auth";

type NotificationItem = {
    id: string;
    read_at: string | null;
    created_at: string;
    data: { title?: string; message?: string; url?: string };
};

export function NotificationBell() {
    const { token } = useAuth();
    const [items, setItems] = useState<NotificationItem[]>([]);
    const [unread, setUnread] = useState(0);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const panel = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const controller = new AbortController();
        setItems([]);
        setUnread(0);
        setOpen(false);
        setError(null);
        if (!token) {
            setLoading(false);
            return;
        }
        const load = async () => {
            try {
                const response = await apiFetch("/notifications?limit=20", {
                    headers: getAuthHeaders(token), cache: "no-store", signal: controller.signal,
                });
                const payload = await response.json();
                if (!response.ok || payload?.status !== 1) {
                    throw new Error(extractApiError(payload, "Could not load notifications."));
                }
                if (controller.signal.aborted) return;
                setItems(Array.isArray(payload.data) ? payload.data : []);
                setUnread(Number(payload.unread_count || 0));
                setError(null);
            } catch (failure) {
                if (!controller.signal.aborted) {
                    setError(failure instanceof Error ? failure.message : "Could not load notifications.");
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };
        setLoading(true);
        void load();
        const refresh = () => { if (document.visibilityState === "visible") void load(); };
        const interval = window.setInterval(refresh, 30000);
        window.addEventListener("focus", refresh);
        return () => {
            controller.abort();
            window.clearInterval(interval);
            window.removeEventListener("focus", refresh);
        };
    }, [token]);

    useEffect(() => {
        if (!open) return;
        const closeOutside = (event: PointerEvent) => {
            if (!panel.current?.contains(event.target as Node)) setOpen(false);
        };
        const closeEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", closeOutside);
        document.addEventListener("keydown", closeEscape);
        return () => {
            document.removeEventListener("pointerdown", closeOutside);
            document.removeEventListener("keydown", closeEscape);
        };
    }, [open]);

    const markRead = async (id?: string) => {
        if (!token || saving) return;
        setSaving(true);
        setError(null);
        try {
            const response = await apiFetch(id ? `/notifications/${encodeURIComponent(id)}/read` : "/notifications/mark-all-read", {
                method: "POST", headers: getAuthHeaders(token),
            });
            const payload = await response.json();
            if (!response.ok || payload?.status !== 1) {
                throw new Error(extractApiError(payload, "Could not mark notifications as read."));
            }
            const wasUnread = items.some(item => item.id === id && !item.read_at);
            setItems(previous => previous.map(item => !id || item.id === id ? { ...item, read_at: item.read_at || new Date().toISOString() } : item));
            setUnread(previous => id ? Math.max(0, previous - (wasUnread ? 1 : 0)) : 0);
        } catch (failure) {
            setError(failure instanceof Error ? failure.message : "Could not mark notifications as read.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="relative" ref={panel}>
            <button type="button" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} aria-controls="customer-notifications" onClick={() => setOpen(value => !value)} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50">
                <Bell size={18} /> Notifications
                {unread > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">{unread > 99 ? "99+" : unread}</span>}
            </button>
            {open && (
                <section id="customer-notifications" aria-label="Notifications" className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border bg-white p-4 shadow-lg">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold">Notifications</h2>
                        {unread > 0 && <button type="button" disabled={saving} onClick={() => void markRead()} className="text-xs text-blue-600 disabled:opacity-50">Mark all read</button>}
                    </div>
                    {error && <p role="alert" className="mb-2 text-xs text-red-600">{error}</p>}
                    {loading ? <p className="py-4 text-sm text-gray-500">Loading...</p> : items.length === 0 && !error ? <p className="py-4 text-sm text-gray-500">No notifications yet.</p> : (
                        <div className="max-h-96 space-y-2 overflow-y-auto">
                            {items.map(item => {
                                const url = item.data.url;
                                const href = url?.startsWith("/user-dashboard/") ? url : "/user-dashboard/orders";
                                return (
                                    <div key={item.id} className={`rounded-lg p-3 ${item.read_at ? "bg-gray-50" : "bg-blue-50"}`}>
                                        <Link href={href} onClick={() => { if (!item.read_at) void markRead(item.id); setOpen(false); }} className="block">
                                            <p className="text-sm font-semibold">{item.data.title || "Notification"}</p>
                                            <p className="mt-1 text-xs text-gray-600">{item.data.message || "You have a new update."}</p>
                                            <time dateTime={item.created_at} className="mt-1 block text-xs text-gray-400">{new Date(item.created_at).toLocaleString()}</time>
                                        </Link>
                                        {!item.read_at && <button type="button" disabled={saving} onClick={() => void markRead(item.id)} className="mt-2 text-xs text-blue-600 disabled:opacity-50">Mark read</button>}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}
