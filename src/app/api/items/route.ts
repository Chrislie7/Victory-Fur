import { NextRequest, NextResponse } from "next/server";
import { supabase, checkAndCreateLowStockNotification } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();

  let query = supabase
    .from("items")
    .select("*")
    .order("name", { ascending: true });

  if (q) {
    query = query.or(
      `name.ilike.%${q}%,sku_or_code.ilike.%${q}%,category.ilike.%${q}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data || [] });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sku_or_code = String(body.sku_or_code || "").trim();
    const name = String(body.name || "").trim();
    const category = String(body.category || "Furniture").trim() || "Furniture";
    const stock_qty = Math.max(0, Number(body.stock_qty ?? 0));
    const min_stock_alert = Math.max(0, Number(body.min_stock_alert ?? 2));
    const unit_price = Math.max(0, Number(body.unit_price ?? 0));

    if (!sku_or_code || !name) {
      return NextResponse.json(
        { error: "Kode barang dan nama furniture wajib diisi." },
        { status: 400 }
      );
    }

    const { data: created, error } = await supabase
      .from("items")
      .insert({
        sku_or_code,
        name,
        category,
        stock_qty,
        min_stock_alert,
        unit_price,
      })
      .select()
      .single();

    if (error) {
      const msg = error.message.includes("duplicate")
        ? "Kode barang tersebut sudah terdaftar."
        : "Gagal menyimpan data barang.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    if (stock_qty > 0) {
      await supabase.from("stock_movements").insert({
        item_id: created.id,
        type: "IN",
        qty: stock_qty,
        note: "Stok awal barang baru",
      });
    }

    await checkAndCreateLowStockNotification(created.id);

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan barang." },
      { status: 400 }
    );
  }
}
