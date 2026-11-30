"use client";

import { useCallback, useEffect, useState } from "react";
import BarcodeScanner from "@/components/BarcodeScanner";

interface FurnitureItem {
  id: number;
  sku_or_code: string;
  name: string;
  category: string;
  stock_qty: number;
  min_stock_alert: number;
  unit_price: number;
}

export default function BarangPage() {
  const [items, setItems] = useState<FurnitureItem[]>([]);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAddScanner, setShowAddScanner] = useState(false);

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Sofa");
  const [stockQty, setStockQty] = useState(1);
  const [minAlert, setMinAlert] = useState(2);
  const [unitPrice, setUnitPrice] = useState(0);

  const [incomingTarget, setIncomingTarget] = useState<FurnitureItem | null>(
    null
  );
  const [incomingQty, setIncomingQty] = useState(1);
  const [saveReceipt, setSaveReceipt] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  const [editingItem, setEditingItem] = useState<FurnitureItem | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadItems(query = "") {
    const res = await fetch(`/api/items?q=${encodeURIComponent(query)}`, {
      cache: "no-store",
    });
    const data = await res.json();
    setItems(data.items || []);
  }

  useEffect(() => {
    loadItems(search);
  }, [search]);

  const handleScannedForNewItem = useCallback((code: string) => {
    setSku(code);
    setMessage(`Kode barcode "${code}" masuk ke form barang baru.`);
  }, []);

  async function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku_or_code: sku,
        name,
        category,
        stock_qty: stockQty,
        min_stock_alert: minAlert,
        unit_price: unitPrice,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Gagal menambah barang.");
      return;
    }
    setMessage(`Barang "${name}" berhasil disimpan.`);
    setSku("");
    setName("");
    setStockQty(1);
    setUnitPrice(0);
    setShowAddForm(false);
    setShowAddScanner(false);
    loadItems(search);
  }

  async function handleIncomingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!incomingTarget) return;

    const formData = new FormData();
    formData.append("incoming_qty", String(incomingQty));
    formData.append("save_receipt", String(saveReceipt));
    formData.append("note", "Barang masuk gudang");
    if (saveReceipt && receiptFile) {
      formData.append("receipt_photo", receiptFile);
    }

    const res = await fetch(`/api/items/${incomingTarget.id}`, {
      method: "PATCH",
      body: formData,
    });
    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "Gagal mencatat barang masuk.");
      return;
    }

    setMessage(
      `Stok "${incomingTarget.name}" bertambah ${incomingQty} unit${
        saveReceipt && receiptFile
          ? " (foto resi tersimpan)"
          : " (tanpa foto resi)"
      }.`
    );
    setIncomingTarget(null);
    setIncomingQty(1);
    setSaveReceipt(false);
    setReceiptFile(null);
    loadItems(search);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;

    const res = await fetch(`/api/items/${editingItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingItem),
    });

    if (res.ok) {
      setMessage(`Data "${editingItem.name}" berhasil diperbarui.`);
      setEditingItem(null);
      loadItems(search);
    }
  }

  async function handleDeleteItem(item: FurnitureItem) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus "${item.name}"?`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/items/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage(`Barang "${item.name}" telah dihapus.`);
      loadItems(search);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-300 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
            Data Barang Gudang
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Tambah barang (bisa scan barcode), catat barang masuk, atau ubah stok.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowAddForm((v) => !v);
            setShowAddScanner(false);
          }}
          className="min-h-[52px] rounded-xl bg-amber-700 px-5 text-base font-extrabold text-white hover:bg-amber-800"
        >
          {showAddForm ? "Tutup Form" : "+ Tambah Barang"}
        </button>
      </div>

      {message && (
        <div
          role="alert"
          className="rounded-2xl border-2 border-blue-600 bg-blue-50 p-4 text-base font-bold text-blue-950"
        >
          {message}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleCreateItem}
          className="rounded-2xl border-2 border-amber-600 bg-white p-5 space-y-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <h2 className="text-xl font-black text-slate-900">
              Form Tambah Barang Baru
            </h2>
            <button
              type="button"
              onClick={() => setShowAddScanner((prev) => !prev)}
              className="min-h-[48px] rounded-xl bg-emerald-700 px-4 text-base font-extrabold text-white hover:bg-emerald-800"
            >
              {showAddScanner ? "Sembunyikan Scanner" : "Scan Barcode Kode"}
            </button>
          </div>

          {showAddScanner && (
            <div className="rounded-2xl border border-emerald-600 bg-slate-50 p-4">
              <BarcodeScanner
                onDetectedCode={handleScannedForNewItem}
                title="Scan Barcode untuk Kode Barang"
                helperText="Arahkan ke barcode barang atau pilih foto barcode; kode otomatis mengisi kolom di bawah."
                submitLabel="Isi Kode"
              />
            </div>
          )}

          <div>
            <label className="block text-base font-bold text-slate-900">
              Kode / Barcode Barang
            </label>
            <input
              required
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="Scan barcode atau ketik kode (mis. FRN-005)"
              className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base text-slate-900"
            />
          </div>

          <div>
            <label className="block text-base font-bold text-slate-900">
              Nama Furniture
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Meja Tamu Kayu Jati"
              className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-base font-bold text-slate-900">
                Kategori
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base"
              />
            </div>
            <div>
              <label className="block text-base font-bold text-slate-900">
                Stok Awal
              </label>
              <input
                type="number"
                min={0}
                value={stockQty}
                onChange={(e) => setStockQty(Number(e.target.value))}
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-base font-bold text-slate-900">
                Batas Stok Menipis
              </label>
              <input
                type="number"
                min={0}
                value={minAlert}
                onChange={(e) => setMinAlert(Number(e.target.value))}
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base"
              />
            </div>
            <div>
              <label className="block text-base font-bold text-slate-900">
                Harga Satuan (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[56px] w-full rounded-xl bg-emerald-700 px-5 text-lg font-extrabold text-white hover:bg-emerald-800"
          >
            Simpan Barang Baru
          </button>
        </form>
      )}

      {incomingTarget && (
        <form
          onSubmit={handleIncomingSubmit}
          className="rounded-2xl border-2 border-emerald-700 bg-white p-5 space-y-4 shadow-md"
        >
          <h2 className="text-xl font-black text-slate-900">
            Barang Masuk — {incomingTarget.name}
          </h2>

          <div>
            <label className="block text-base font-bold">
              Jumlah Unit Masuk
            </label>
            <input
              type="number"
              min={1}
              value={incomingQty}
              onChange={(e) =>
                setIncomingQty(Math.max(1, Number(e.target.value)))
              }
              className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-lg font-bold"
            />
          </div>

          <div className="rounded-xl border border-slate-300 bg-slate-50 p-4 space-y-3">
            <p className="text-base font-bold text-slate-900">
              Opsi Foto Resi Barang Masuk:
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSaveReceipt(true)}
                className={`min-h-[50px] rounded-xl border-2 px-4 text-base font-bold ${
                  saveReceipt
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                Simpan Foto Resi
              </button>
              <button
                type="button"
                onClick={() => {
                  setSaveReceipt(false);
                  setReceiptFile(null);
                }}
                className={`min-h-[50px] rounded-xl border-2 px-4 text-base font-bold ${
                  !saveReceipt
                    ? "border-slate-800 bg-slate-800 text-white"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                Lewati / Tanpa Resi
              </button>
            </div>

            {saveReceipt && (
              <div>
                <label className="block text-sm font-bold text-slate-800">
                  Pilih / Foto Resi
                </label>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                  className="mt-1.5 block w-full text-sm text-slate-700"
                />
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIncomingTarget(null)}
              className="min-h-[52px] flex-1 rounded-xl border border-slate-300 bg-white font-bold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[52px] flex-1 rounded-xl bg-emerald-700 font-extrabold text-white hover:bg-emerald-800"
            >
              Simpan Stok Masuk
            </button>
          </div>
        </form>
      )}

      {editingItem && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-2xl border-2 border-blue-700 bg-white p-5 space-y-4"
        >
          <h2 className="text-xl font-black text-slate-900">Edit Barang</h2>
          <div>
            <label className="block text-base font-bold">Nama Furniture</label>
            <input
              type="text"
              value={editingItem.name}
              onChange={(e) =>
                setEditingItem({ ...editingItem, name: e.target.value })
              }
              className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-base font-bold">Stok Saat Ini</label>
              <input
                type="number"
                min={0}
                value={editingItem.stock_qty}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    stock_qty: Math.max(0, Number(e.target.value)),
                  })
                }
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base"
              />
            </div>
            <div>
              <label className="block text-base font-bold">Batas Menipis</label>
              <input
                type="number"
                min={0}
                value={editingItem.min_stock_alert}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    min_stock_alert: Math.max(0, Number(e.target.value)),
                  })
                }
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 px-4 text-base"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="min-h-[52px] flex-1 rounded-xl border border-slate-300 font-bold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[52px] flex-1 rounded-xl bg-blue-700 font-extrabold text-white"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      )}

      {/* Pencarian */}
      <div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama barang atau kode..."
          className="min-h-[52px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
        />
      </div>

      {/* Daftar barang bersih */}
      <div className="space-y-3">
        {items.map((item) => {
          const isLow = item.stock_qty <= item.min_stock_alert;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-300 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-sm font-bold text-slate-700">
                    {item.sku_or_code}
                  </span>
                  <span className="text-sm font-semibold text-slate-500">
                    {item.category}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {item.name}
                </h3>
                <p
                  className={`text-base font-extrabold ${
                    isLow ? "text-red-700" : "text-emerald-800"
                  }`}
                >
                  Stok: {item.stock_qty} unit {isLow ? "(Stok Menipis)" : ""}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 sm:shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIncomingTarget(item);
                    setIncomingQty(1);
                    setSaveReceipt(false);
                    setReceiptFile(null);
                  }}
                  className="min-h-[48px] rounded-xl bg-emerald-700 px-4 text-sm font-extrabold text-white hover:bg-emerald-800"
                >
                  + Masuk
                </button>
                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="min-h-[48px] rounded-xl border border-slate-300 bg-slate-50 px-4 text-sm font-bold text-slate-900 hover:bg-slate-100"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(item)}
                  className="min-h-[48px] rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-bold text-red-800 hover:bg-red-100"
                >
                  Hapus
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
