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
      <header className="rounded-3xl border-2 border-amber-300 bg-white p-6 shadow-sm">
        <p className="text-base font-bold text-amber-700">Toko Furniture</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Gudang Harian
        </h1>
        <p className="mt-2 text-lg text-slate-700">
          Total jenis barang terdaftar: <strong>{totalItems} barang</strong>
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/scan"
          className="flex min-h-[72px] items-center justify-center rounded-2xl bg-emerald-700 px-6 text-xl font-extrabold text-white shadow hover:bg-emerald-800"
        >
          📷 Scan Barang Terjual
        </Link>
        <Link
          href="/barang"
          className="flex min-h-[72px] items-center justify-center rounded-2xl border-2 border-slate-800 bg-white px-6 text-xl font-bold text-slate-900 hover:bg-slate-50"
        >
          🛋️ Stok & Tambah Barang
        </Link>
      </div>

      <section className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">
            Notifikasi{" "}
            {unreadCount > 0 && (
              <span className="ml-2 inline-block rounded-full bg-red-600 px-3.5 py-1 text-sm font-extrabold text-white">
                {unreadCount} baru
              </span>
            )}
          </h2>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="min-h-[48px] rounded-xl bg-slate-200 px-4 text-base font-bold text-slate-900 hover:bg-slate-300"
            >
              Tandai Dibaca
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 p-4 text-base text-slate-600">
            Belum ada notifikasi saat ini.
          </p>
        ) : (
          <ul className="space-y-3">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={`rounded-2xl border-2 p-4 ${
                  !n.is_read
                    ? "border-amber-400 bg-amber-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <p className="text-lg font-extrabold text-slate-900">
                  {n.title}
                </p>
                <p className="mt-1 text-base text-slate-700">{n.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
