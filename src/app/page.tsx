"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function HomePage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

  async function loadDashboard() {
    const [notifRes, itemsRes] = await Promise.all([
      fetch("/api/notifications", { cache: "no-store" }),
      fetch("/api/items", { cache: "no-store" }),
    ]);

    if (notifRes.ok) {
      const notifData = await notifRes.json();
      setNotifications(notifData.notifications || []);
      setUnreadCount(notifData.unreadCount || 0);
    }

    if (itemsRes.ok) {
      const itemsData = await itemsRes.json();
      setTotalItems((itemsData.items || []).length);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    loadDashboard();
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-300 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
            Ringkasan Gudang
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Jenis barang terdaftar: <strong className="text-slate-900">{totalItems} item</strong>
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/scan"
            className="flex min-h-[54px] items-center justify-center rounded-xl bg-emerald-700 px-5 text-base font-extrabold text-white hover:bg-emerald-800"
          >
            Scan Barang Terjual
          </Link>
          <Link
            href="/barang"
            className="flex min-h-[54px] items-center justify-center rounded-xl border-2 border-slate-800 bg-white px-5 text-base font-extrabold text-slate-900 hover:bg-slate-50"
          >
            Kelola Barang
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-300 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">
              Notifikasi & Pengingat
            </h2>
            {unreadCount > 0 && (
              <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-extrabold text-white">
                {unreadCount} baru
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="min-h-[46px] rounded-xl bg-slate-200 px-4 text-sm font-extrabold text-slate-900 hover:bg-slate-300"
            >
              Tandai Semua Dibaca
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <p className="py-4 text-base text-slate-600">
            Tidak ada notifikasi saat ini.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`py-4 ${!n.is_read ? "bg-amber-50/60 px-3 rounded-xl" : ""}`}
              >
                <p className="text-lg font-extrabold text-slate-900">
                  {n.title}
                </p>
                <p className="mt-1 text-base text-slate-700">{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
