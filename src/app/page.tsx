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
    <div className="space-y-5">
      <header className="rounded-2xl border-2 border-amber-300 bg-white p-5">
        <p className="text-base font-semibold text-amber-700">Toko Furniture</p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Gudang Harian
        </h1>
        <p className="mt-2 text-base text-slate-700">
          Total jenis barang terdaftar: <strong>{totalItems} barang</strong>
        </p>
      </header>

      <div className="grid grid-cols-1 gap-3">
        <Link
          href="/scan"
          className="flex min-h-[68px] items-center justify-center rounded-2xl bg-emerald-700 px-5 text-xl font-extrabold text-white shadow hover:bg-emerald-800"
        >
          📷 Scan Barang Terjual
        </Link>
        <Link
          href="/barang"
          className="flex min-h-[60px] items-center justify-center rounded-2xl border-2 border-slate-800 bg-white px-5 text-lg font-bold text-slate-900 hover:bg-slate-50"
        >
          🛋️ Lihat Stok & Barang Masuk
        </Link>
      </div>

      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">
            Notifikasi{" "}
            {unreadCount > 0 && (
              <span className="ml-1 inline-block rounded-full bg-red-600 px-3 py-0.5 text-sm font-bold text-white">
                {unreadCount} baru
              </span>
            )}
          </h2>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="min-h-[44px] rounded-xl bg-slate-200 px-3 text-sm font-bold text-slate-900 hover:bg-slate-300"
            >
              Tandai Dibaca
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-4 text-base text-slate-600">
            Belum ada notifikasi saat ini.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={`rounded-xl border-2 p-3.5 ${
                  !n.is_read
                    ? "border-amber-400 bg-amber-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <p className="text-base font-bold text-slate-900">{n.title}</p>
                <p className="mt-1 text-base text-slate-700">{n.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
