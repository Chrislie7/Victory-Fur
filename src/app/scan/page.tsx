"use client";

import { useCallback, useEffect, useState } from "react";
import BarcodeScanner from "@/components/BarcodeScanner";

interface FurnitureItem {
  id: number;
  sku_or_code: string;
  name: string;
  category: string;
  stock_qty: number;
  unit_price: number;
}

export default function ScanPage() {
  const [allItems, setAllItems] = useState<FurnitureItem[]>([]);
  const [selectedCode, setSelectedCode] = useState("");
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/items", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setAllItems(data.items || []));
  }, []);

  const handleDetectedCode = useCallback((code: string) => {
    setSelectedCode(code);
    setQty(1);
    setFeedback(null);
  }, []);

  const matchedItem = allItems.find(
    (item) =>
      item.sku_or_code.toLowerCase() === selectedCode.trim().toLowerCase()
  );

  async function handleConfirmSold() {
    if (!selectedCode.trim()) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/sell", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: selectedCode.trim(), qty }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({
          ok: false,
          text: data.error || "Gagal mencatat penjualan.",
        });
      } else {
        setFeedback({ ok: true, text: data.message });
        setSelectedCode("");
        setQty(1);
        const refreshed = await fetch("/api/items", { cache: "no-store" });
        const refreshedData = await refreshed.json();
        setAllItems(refreshedData.items || []);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-300 pb-4">
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
          Catat Barang Terjual
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Scan barcode barang yang laku, lalu tekan tombol simpan penjualan.
        </p>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`rounded-2xl border-2 p-4 text-base font-extrabold ${
            feedback.ok
              ? "border-emerald-700 bg-emerald-50 text-emerald-950"
              : "border-red-700 bg-red-50 text-red-950"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Langkah 1: Scanner */}
      <section className="rounded-2xl border border-slate-300 bg-white p-5 space-y-4">
        <h2 className="text-lg font-extrabold text-amber-800">
          Langkah 1 — Pindai Barcode
        </h2>
        <BarcodeScanner
          onDetectedCode={handleDetectedCode}
          title="Kamera Scan Barang Terjual"
          submitLabel="Pilih Kode"
        />

        <div className="pt-2">
          <label
            htmlFor="quick-select-item"
            className="block text-base font-bold text-slate-800"
          >
            Pilih dari Daftar Barang (Alternatif Tanpa Scan)
          </label>
          <select
            id="quick-select-item"
            value={selectedCode}
            onChange={(e) => handleDetectedCode(e.target.value)}
            className="mt-2 min-h-[54px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
          >
            <option value="">-- Pilih barang furniture --</option>
            {allItems.map((item) => (
              <option key={item.id} value={item.sku_or_code}>
                {item.sku_or_code} — {item.name} (Stok: {item.stock_qty})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Langkah 2: Konfirmasi Terjual */}
      {selectedCode && (
        <section className="rounded-2xl border-2 border-emerald-700 bg-white p-5 space-y-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                Langkah 2 — Konfirmasi Penjualan
              </span>
              <h2 className="mt-1 text-2xl font-black text-slate-900">
                {matchedItem ? matchedItem.name : `Kode: ${selectedCode}`}
              </h2>
              <p className="mt-1 text-base text-slate-700">
                Kode: <strong>{selectedCode}</strong>
                {matchedItem ? ` • Stok tersisa: ${matchedItem.stock_qty} unit` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCode("")}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              Ganti
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3">
            <span className="text-base font-extrabold text-slate-900">
              Jumlah Terjual
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-400 bg-white text-2xl font-black"
              >
                -
              </button>
              <span className="min-w-[36px] text-center text-2xl font-black">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((prev) => prev + 1)}
                className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-400 bg-white text-2xl font-black"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmSold}
            className="min-h-[60px] w-full rounded-xl bg-emerald-700 px-6 text-xl font-black text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {submitting
              ? "Menyimpan..."
              : `Simpan Terjual (${qty} Unit)`}
          </button>
        </section>
      )}
    </div>
  );
}
