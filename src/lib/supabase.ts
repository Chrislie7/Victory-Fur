import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Pastikan NEXT_PUBLIC_SUPABASE_URL dan Supabase key sudah diisi di environment variables."
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
});

export async function checkAndCreateLowStockNotification(itemId: number) {
  const { data: item } = await supabase
    .from("items")
    .select("id, name, stock_qty, min_stock_alert")
    .eq("id", itemId)
    .single();

  if (!item) return;

  if (item.stock_qty <= item.min_stock_alert) {
    const { data: existing } = await supabase
      .from("notifications")
      .select("id")
      .eq("is_read", false)
      .ilike("message", `%${item.name}%`)
      .limit(1);

    if (!existing || existing.length === 0) {
      const statusText =
        item.stock_qty <= 0
          ? "HABIS (0 unit)"
          : `menipis (sisa ${item.stock_qty} unit)`;

      await supabase.from("notifications").insert({
        title: `Pengingat Stok: ${item.name}`,
        message: `Stok "${item.name}" sedang ${statusText}. Batas minimum: ${item.min_stock_alert} unit.`,
        is_read: false,
      });
    }
  }
}
