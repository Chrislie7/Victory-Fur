"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menus = [
  { href: "/", label: "Beranda", icon: "🏠" },
  { href: "/scan", label: "Scan Jual", icon: "📷" },
  { href: "/barang", label: "Barang", icon: "🛋️" },
  { href: "/laporan", label: "Laporan", icon: "📊" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu Utama"
      className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-slate-300 bg-white shadow-xl"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-4 gap-2 px-3 py-2">
        {menus.map((menu) => {
          const active =
            menu.href === "/" ? pathname === "/" : pathname.startsWith(menu.href);

          return (
            <Link
              key={menu.href}
              href={menu.href}
              className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl text-center transition ${
                active
                  ? "bg-amber-600 font-extrabold text-white shadow-sm"
                  : "bg-slate-100 font-bold text-slate-900 hover:bg-slate-200"
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden="true">
                {menu.icon}
              </span>
              <span className="mt-1 text-base leading-tight">{menu.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
