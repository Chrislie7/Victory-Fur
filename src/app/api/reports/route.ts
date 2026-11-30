import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const period =
    req.nextUrl.searchParams.get("period") === "monthly" ? "monthly" : "weekly";
  const days = period === "monthly" ? 30 : 7;
  const sinceIso = new Date(
    Date.now() - days * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data: movementsRaw, error } = await supabase
    .from("stock_movements")
    .select(
      "id, type, qty, note, receipt_photo_url, created_at, item_id, items(name, sku_or_code)"
    )
    .gte("created_at", sinceIso)
    .order("id", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const movements = (movementsRaw || []).map((row) => {
    const joined = Array.isArray(row.items) ? row.items[0] : row.items;
    return {
      id: row.id,
      type: row.type as "IN" | "OUT",
      qty: row.qty,
      note: row.note,
      receipt_photo_url: row.receipt_photo_url,
      created_at: row.created_at,
      name: joined?.name || "Barang",
      sku_or_code: joined?.sku_or_code || "-",
    };
  });

  const totals = movements.reduce(
    (acc, m) => {
      if (m.type === "IN") acc.total_in += m.qty;
      if (m.type === "OUT") acc.total_out += m.qty;
      if (m.receipt_photo_url) acc.total_receipts += 1;
      return acc;
    },
    { total_in: 0, total_out: 0, total_receipts: 0 }
  );

  return NextResponse.json({
    period,
    totals,
    movements,
  });
}
