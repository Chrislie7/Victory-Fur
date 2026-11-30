import { NextRequest, NextResponse } from "next/server";
import { supabase, checkAndCreateLowStockNotification } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const code = String(body.code || "").trim();
  const qty = Math.max(1, Number(body.qty || 1));

  if (!code) {
    return NextResponse.json(
      { error: "Masukkan atau scan kode barang." },
      { status: 400 }
    );
  }

  const { data: item } = await supabase
    .from("items")
    .select("*")
    .ilike("sku_or_code", code)
    .limit(1)
    .maybeSingle();

  if (!item) {
    return NextResponse.json(
      { error: `Barang dengan kode "${code}" tidak ditemukan.` },
      { status: 404 }
    );
  }

  if (item.stock_qty < qty) {
    return NextResponse.json(
      {
        error: `Stok "${item.name}" tidak cukup. Tersisa ${item.stock_qty} unit.`,
      },
      { status: 400 }
    );
  }

  const nextStock = item.stock_qty - qty;

  const { data: updated, error } = await supabase
    .from("items")
    .update({
      stock_qty: nextStock,
      updated_at: new Date().toISOString(),
    })
    .eq("id", item.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Gagal mencatat barang terjual." },
      { status: 500 }
    );
  }

  await supabase.from("stock_movements").insert({
    item_id: item.id,
    type: "OUT",
    qty,
    note: "Barang terjual (via scanner)",
  });

  await checkAndCreateLowStockNotification(item.id);

  return NextResponse.json({
    message: `Berhasil mencatat ${qty} unit "${item.name}" terjual.`,
    item: updated,
  });
}
