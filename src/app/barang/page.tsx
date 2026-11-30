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
    setShowAddScanner(false);
    setMessage(`Kode barcode "${code}" berhasil dipindai untuk barang baru.`);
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
    setMessage(`Barang "${name}" berhasil ditambahkan.`);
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
          ? " (foto resi tersimpan di cloud)"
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
      `Yakin ingin menghapus "${item.name}" dari daftar gudang?`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/items/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage(`Barang "${item.name}" telah dihapus.`);
      loadItems(search);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Stok & Barang Furniture
        </h1>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((v) => !v);
            setShowAddScanner(false);
          }}
          className="min-h-[58px] w-full rounded-2xl bg-amber-600 px-5 text-lg font-extrabold text-white hover:bg-amber-700"
        >
          {showAddForm ? "Tutup Form Tambah Barang" : "+ Tambah Barang Baru"}
        </button>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama sofa, meja, lemari, atau kode..."
          className="min-h-[54px] w-full rounded-xl border-2 border-slate-300 px-4 text-base text-slate-900 sm:text-lg"
        />
      </div>

      {message && (
        <div className="rounded-2xl border-2 border-blue-500 bg-blue-50 p-4 text-base font-bold text-blue-950">
          {message}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleCreateItem}
          className="rounded-3xl border-2 border-amber-500 bg-white p-5 space-y-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Tambah Barang Baru
            </h2>
            <button
              type="button"
              onClick={() => setShowAddScanner((prev) => !prev)}
              className="min-h-[48px] rounded-xl bg-emerald-700 px-4 text-base font-extrabold text-white hover:bg-emerald-800"
            >
              {showAddScanner ? "Tutup Scanner" : "📷 Scan Barcode Kode"}
            </button>
          </div>

          {showAddScanner && (
            <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/50 p-4">
              <BarcodeScanner
                onDetectedCode={handleScannedForNewItem}
                title="Scan Barcode untuk Isi Kode Barang"
                helperText="Arahkan kamera ke barcode barang baru atau pilih foto barcode."
                submitLabel="Pakai Kode Ini"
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
              placeholder="Scan barcode di atas atau ketik (mis. FRN-005)"
              className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base text-slate-900 sm:text-lg"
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
              placeholder="Contoh: Meja Tamu Kayu Minimalis"
              className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base text-slate-900 sm:text-lg"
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
                className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base text-slate-900 sm:text-lg"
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
                className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base text-slate-900 sm:text-lg"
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
                className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base text-slate-900 sm:text-lg"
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
                className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base text-slate-900 sm:text-lg"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[58px] w-full rounded-2xl bg-emerald-700 px-5 text-lg font-extrabold text-white hover:bg-emerald-800"
          >
            Simpan Barang
          </button>
        </form>
      )}

      {incomingTarget && (
        <form
          onSubmit={handleIncomingSubmit}
          className="rounded-3xl border-2 border-emerald-600 bg-white p-5 space-y-4 shadow-md"
        >
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            Barang Masuk: {incomingTarget.name}
          </h2>

          <div>
            <label className="block text-base font-bold text-slate-900">
              Jumlah Barang Masuk (Unit)
            </label>
            <input
              type="number"
              min={1}
              value={incomingQty}
              onChange={(e) =>
                setIncomingQty(Math.max(1, Number(e.target.value)))
              }
              className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-lg font-bold"
            />
          </div>

          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 space-y-3">
            <p className="text-base font-bold text-slate-900">
              Apakah ingin menyimpan foto resi barang masuk?
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSaveReceipt(true)}
                className={`min-h-[52px] rounded-xl border-2 px-4 text-base font-bold ${
                  saveReceipt
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                Ya, Simpan Foto Resi
              </button>
              <button
                type="button"
                onClick={() => {
                  setSaveReceipt(false);
                  setReceiptFile(null);
                }}
                className={`min-h-[52px] rounded-xl border-2 px-4 text-base font-bold ${
                  !saveReceipt
                    ? "border-slate-800 bg-slate-800 text-white"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                Tidak / Lewati Resi
              </button>
            </div>

            {saveReceipt && (
              <div>
                <label className="block text-sm font-bold text-slate-800">
                  Ambil Foto atau Pilih Gambar Resi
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
              className="min-h-[54px] flex-1 rounded-xl border-2 border-slate-300 bg-white text-base font-bold text-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[54px] flex-1 rounded-xl bg-emerald-700 text-base font-extrabold text-white hover:bg-emerald-800"
            >
              Simpan Stok Masuk
            </button>
          </div>
        </form>
      )}

      {editingItem && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-3xl border-2 border-blue-600 bg-white p-5 space-y-4"
        >
          <h2 className="text-xl font-extrabold text-slate-900">Edit Barang</h2>
          <div>
            <label className="block text-base font-bold">Nama Furniture</label>
            <input
              type="text"
              value={editingItem.name}
              onChange={(e) =>
                setEditingItem({ ...editingItem, name: e.target.value })
              }
              className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base"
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
                className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base"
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
                className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-base"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="min-h-[52px] flex-1 rounded-xl border-2 border-slate-300 font-bold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[52px] flex-1 rounded-xl bg-blue-700 font-bold text-white"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {items.map((item) => {
          const isLow = item.stock_qty <= item.min_stock_alert;
          return (
            <article
              key={item.id}
              className="rounded-2xl border-2 border-slate-200 bg-white p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-lg bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">
                    {item.sku_or_code} • {item.category}
                  </span>
                  <h3 className="mt-1.5 text-xl font-extrabold text-slate-900">
                    {item.name}
                  </h3>
                </div>
                <span
                  className={`shrink-0 rounded-xl px-3.5 py-1.5 text-base font-extrabold ${
                    isLow
                      ? "bg-red-100 text-red-800"
                      : "bg-emerald-100 text-emerald-900"
                  }`}
                >
                  Stok: {item.stock_qty}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIncomingTarget(item);
                    setIncomingQty(1);
                    setSaveReceipt(false);
                    setReceiptFile(null);
                  }}
                  className="min-h-[50px] rounded-xl bg-emerald-700 px-3 text-base font-bold text-white hover:bg-emerald-800"
                >
                  + Masuk
                </button>
                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="min-h-[50px] rounded-xl border-2 border-slate-300 bg-slate-50 px-3 text-base font-bold text-slate-900 hover:bg-slate-100"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(item)}
                  className="min-h-[50px] rounded-xl border-2 border-red-200 bg-red-50 px-3 text-base font-bold text-red-800 hover:bg-red-100"
                >
                  Hapus
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
