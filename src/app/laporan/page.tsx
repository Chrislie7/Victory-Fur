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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-300 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
            Laporan Mingguan & Bulanan
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Pantau barang masuk, barang terjual, dan foto resi.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPeriod("weekly")}
            className={`min-h-[48px] rounded-xl border-2 px-4 text-sm font-extrabold ${
              period === "weekly"
                ? "border-amber-700 bg-amber-700 text-white"
                : "border-slate-300 bg-white text-slate-900"
            }`}
          >
            7 Hari
          </button>
          <button
            type="button"
            onClick={() => setPeriod("monthly")}
            className={`min-h-[48px] rounded-xl border-2 px-4 text-sm font-extrabold ${
              period === "monthly"
                ? "border-amber-700 bg-amber-700 text-white"
                : "border-slate-300 bg-white text-slate-900"
            }`}
          >
            30 Hari
          </button>
        </div>
      </div>

      {report && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-300 bg-white p-5">
              <p className="text-sm font-bold text-slate-600">Barang Masuk</p>
              <p className="mt-1 text-3xl font-black text-emerald-700">
                +{report.totals.total_in}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-300 bg-white p-5">
              <p className="text-sm font-bold text-slate-600">Barang Terjual</p>
              <p className="mt-1 text-3xl font-black text-amber-700">
                -{report.totals.total_out}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-300 bg-white p-5">
              <p className="text-sm font-bold text-slate-600">Foto Resi</p>
              <p className="mt-1 text-3xl font-black text-slate-900">
                {report.totals.total_receipts}
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={downloadCsv}
              className="min-h-[48px] rounded-xl border-2 border-slate-800 bg-white px-5 text-sm font-extrabold text-slate-900 hover:bg-slate-50"
            >
              Unduh CSV ({period === "weekly" ? "Mingguan" : "Bulanan"})
            </button>
          </div>

          <section className="rounded-2xl border border-slate-300 bg-white p-5 space-y-3">
            <h2 className="text-xl font-black text-slate-900">
              Riwayat Transaksi
            </h2>

            {report.movements.length === 0 ? (
              <p className="py-3 text-base text-slate-600">
                Belum ada transaksi pada periode ini.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {report.movements.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <span
                        className={`inline-block rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
                          m.type === "IN"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {m.type === "IN" ? "MASUK" : "TERJUAL"} • {m.qty} unit
                      </span>
                      <p className="mt-1 text-lg font-extrabold text-slate-900">
                        {m.name}{" "}
                        <span className="text-sm font-semibold text-slate-500">
                          ({m.sku_or_code})
                        </span>
                      </p>
                      {m.receipt_photo_url && (
                        <a
                          href={m.receipt_photo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-block text-sm font-bold text-blue-700 underline"
                        >
                          Lihat Foto Resi
                        </a>
                      )}
                    </div>
                    <span className="text-sm text-slate-500 sm:text-right">
                      {m.created_at}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
