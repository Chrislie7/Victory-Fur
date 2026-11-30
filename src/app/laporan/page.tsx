"use client";

import { useEffect, useState } from "react";

interface MovementRow {
  id: number;
  type: "IN" | "OUT";
  qty: number;
  note: string | null;
  receipt_photo_url: string | null;
  created_at: string;
  name: string;
  sku_or_code: string;
}

interface ReportPayload {
  period: "weekly" | "monthly";
  totals: {
    total_in: number;
    total_out: number;
    total_receipts: number;
  };
  movements: MovementRow[];
}

export default function LaporanPage() {
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");
  const [report, setReport] = useState<ReportPayload | null>(null);

  useEffect(() => {
    fetch(`/api/reports?period=${period}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setReport(data));
  }, [period]);

  function downloadCsv() {
    if (!report) return;
    const header = [
      "Tanggal",
      "Jenis",
      "Kode",
      "Nama Barang",
      "Jumlah",
      "Foto Resi",
    ];
    const rows = report.movements.map((m) => [
      m.created_at,
      m.type === "IN" ? "Barang Masuk" : "Barang Terjual",
      m.sku_or_code,
      `"${m.name.replace(/"/g, '""')}"`,
      String(m.qty),
      m.receipt_photo_url || "Tidak ada",
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-gudang-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-3">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Laporan Gudang
        </h1>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setPeriod("weekly")}
            className={`min-h-[52px] rounded-xl border-2 text-base font-bold ${
              period === "weekly"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-slate-300 bg-white text-slate-900"
            }`}
          >
            Mingguan (7 Hari)
          </button>
          <button
            type="button"
            onClick={() => setPeriod("monthly")}
            className={`min-h-[52px] rounded-xl border-2 text-base font-bold ${
              period === "monthly"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-slate-300 bg-white text-slate-900"
            }`}
          >
            Bulanan (30 Hari)
          </button>
        </div>
      </div>

      {report && (
        <>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border-2 border-emerald-200 bg-white p-3.5 text-center">
              <p className="text-xs font-bold text-slate-600">BARANG MASUK</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                +{report.totals.total_in}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-amber-200 bg-white p-3.5 text-center">
              <p className="text-xs font-bold text-slate-600">TERJUAL</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-700">
                -{report.totals.total_out}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-center">
              <p className="text-xs font-bold text-slate-600">FOTO RESI</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {report.totals.total_receipts}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={downloadCsv}
            className="min-h-[52px] w-full rounded-xl border-2 border-slate-800 bg-white px-4 text-base font-bold text-slate-900 hover:bg-slate-50"
          >
            ⬇️ Unduh Rekap CSV ({period === "weekly" ? "Mingguan" : "Bulanan"})
          </button>

          <section className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              Riwayat Transaksi
            </h2>

            {report.movements.length === 0 ? (
              <p className="text-base text-slate-600">
                Belum ada transaksi pada periode ini.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {report.movements.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
                          m.type === "IN"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {m.type === "IN" ? "MASUK" : "TERJUAL"} ({m.qty} unit)
                      </span>
                      <span className="text-xs text-slate-500">
                        {m.created_at}
                      </span>
                    </div>
                    <p className="text-base font-bold text-slate-900">
                      {m.name} ({m.sku_or_code})
                    </p>
                    {m.receipt_photo_url && (
                      <a
                        href={m.receipt_photo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-sm font-bold text-blue-700 underline"
                      >
                        Lihat Foto Resi
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
