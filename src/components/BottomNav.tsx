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
      className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-slate-300 bg-white shadow-lg"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 p-1.5">
        {menus.map((menu) => {
          const active =
            menu.href === "/" ? pathname === "/" : pathname.startsWith(menu.href);

          return (
            <Link
              key={menu.href}
              href={menu.href}
              className={`flex min-h-[60px] flex-col items-center justify-center rounded-xl text-center transition ${
                active
                  ? "bg-amber-600 font-bold text-white"
                  : "bg-slate-50 font-semibold text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span className="text-xl leading-none" aria-hidden="true">
                {menu.icon}
              </span>
              <span className="mt-1 text-sm leading-tight">{menu.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
