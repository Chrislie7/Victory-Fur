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
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-emerald-300 bg-white p-4">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Scan Barang Terjual
        </h1>
        <p className="mt-1 text-base text-slate-700">
          Langkah 1: Scan atau pilih barang. Langkah 2: Tekan tombol terjual.
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border-2 p-4 text-base font-bold ${
            feedback.ok
              ? "border-emerald-600 bg-emerald-50 text-emerald-950"
              : "border-red-600 bg-red-50 text-red-950"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <BarcodeScanner onDetectedCode={handleDetectedCode} />

      <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-2.5">
        <label
          htmlFor="quick-select-item"
          className="block text-base font-bold text-slate-900"
        >
          Pilihan Cepat Barang (Bisa Sentuh Langsung)
        </label>
        <select
          id="quick-select-item"
          value={selectedCode}
          onChange={(e) => handleDetectedCode(e.target.value)}
          className="min-h-[52px] w-full rounded-xl border-2 border-slate-300 bg-white px-3 text-base text-slate-900"
        >
          <option value="">-- Pilih barang furniture --</option>
          {allItems.map((item) => (
            <option key={item.id} value={item.sku_or_code}>
              {item.sku_or_code} — {item.name} (Stok: {item.stock_qty})
            </option>
          ))}
        </select>
      </div>

      {selectedCode && (
        <div className="rounded-2xl border-2 border-emerald-600 bg-emerald-50 p-4 space-y-4">
          <div>
            <p className="text-sm font-bold uppercase text-emerald-800">
              Barang Terpilih
            </p>
            <p className="text-xl font-extrabold text-slate-900">
              {matchedItem ? matchedItem.name : `Kode: ${selectedCode}`}
            </p>
            {matchedItem && (
              <p className="mt-1 text-base text-slate-700">
                Kode: <strong>{matchedItem.sku_or_code}</strong> • Sisa stok saat
                ini: <strong>{matchedItem.stock_qty} unit</strong>
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-base font-bold text-slate-900">
              Jumlah Terjual:
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                className="min-h-[48px] min-w-[48px] rounded-xl border-2 border-slate-400 bg-white text-2xl font-bold"
              >
                -
              </button>
              <span className="min-w-[36px] text-center text-2xl font-extrabold">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((prev) => prev + 1)}
                className="min-h-[48px] min-w-[48px] rounded-xl border-2 border-slate-400 bg-white text-2xl font-bold"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmSold}
            className="min-h-[60px] w-full rounded-2xl bg-emerald-700 px-5 text-xl font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {submitting
              ? "Menyimpan..."
              : `Catat ${qty} Unit Terjual (Kurangi Stok)`}
          </button>
        </div>
      )}
    </div>
  );
}
