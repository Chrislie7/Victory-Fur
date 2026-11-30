"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Beranda" },
  { href: "/scan", label: "Scan Jual" },
  { href: "/barang", label: "Barang" },
  { href: "/laporan", label: "Laporan" },
];

export default function TopNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-300 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-3xl px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-2 pb-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
              Toko Furniture
            </span>
            <p className="text-xl font-black text-slate-900">Gudang Mebel</p>
          </div>
          <span className="rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold text-amber-900">
            Mode Ramah Lansia
          </span>
        </div>

        <nav
          aria-label="Navigasi Utama"
          className="grid grid-cols-4 gap-2"
        >
          {tabs.map((tab) => {
            const isActive =
              tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex min-h-[50px] items-center justify-center rounded-xl px-2 text-center text-base font-extrabold transition ${
                  isActive
                    ? "bg-amber-700 text-white shadow-sm"
                    : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
