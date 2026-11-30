import { NextRequest, NextResponse } from "next/server";
import { supabase, checkAndCreateLowStockNotification } from "@/lib/supabase";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const itemId = Number(id);

  const { data: existing } = await supabase
    .from("items")
    .select("*")
    .eq("id", itemId)
    .single();

  if (!existing) {
    return NextResponse.json(
      { error: "Barang tidak ditemukan." },
      { status: 404 }
    );
  }

  const contentType = req.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const incomingQty = Math.max(1, Number(formData.get("incoming_qty") || 1));
    const saveReceipt = String(formData.get("save_receipt") || "false") === "true";
    const note = String(formData.get("note") || "Barang masuk gudang").trim();
    const receiptFile = formData.get("receipt_photo") as File | null;

    let receiptPhotoUrl: string | null = null;

    if (saveReceipt && receiptFile && receiptFile.size > 0) {
      const ext = receiptFile.name.split(".").pop() || "jpg";
      const filePath = `resi-${itemId}-${Date.now()}.${ext}`;
      const arrayBuffer = await receiptFile.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(filePath, Buffer.from(arrayBuffer), {
          contentType: receiptFile.type || "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `Gagal mengunggah foto resi: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from("receipts")
        .getPublicUrl(filePath);

      receiptPhotoUrl = publicUrlData.publicUrl;
    }

    const updatedQty = existing.stock_qty + incomingQty;

    const { data: updatedItem, error: updateError } = await supabase
      .from("items")
      .update({
        stock_qty: updatedQty,
        updated_at: new Date().toISOString(),
      })
      .eq("id", itemId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: "Gagal memperbarui stok barang masuk." },
        { status: 500 }
      );
    }

    await supabase.from("stock_movements").insert({
      item_id: itemId,
      type: "IN",
      qty: incomingQty,
      note,
      receipt_photo_url: receiptPhotoUrl,
    });

    return NextResponse.json({
      item: updatedItem,
      receipt_photo_url: receiptPhotoUrl,
    });
  }

  const body = await req.json();
  const sku_or_code = String(body.sku_or_code ?? existing.sku_or_code).trim();
  const name = String(body.name ?? existing.name).trim();
  const category = String(body.category ?? existing.category).trim();
  const min_stock_alert = Math.max(
    0,
    Number(body.min_stock_alert ?? existing.min_stock_alert)
  );
  const unit_price = Math.max(0, Number(body.unit_price ?? existing.unit_price));
  const stock_qty = Math.max(0, Number(body.stock_qty ?? existing.stock_qty));

  const { data: updatedItem, error } = await supabase
    .from("items")
    .update({
      sku_or_code,
      name,
      category,
      min_stock_alert,
      unit_price,
      stock_qty,
      updated_at: new Date().toISOString(),
    })
    .eq("id", itemId)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Gagal memperbarui barang." },
      { status: 500 }
    );
  }

  await checkAndCreateLowStockNotification(itemId);
  return NextResponse.json({ item: updatedItem });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const itemId = Number(id);

  const { error } = await supabase.from("items").delete().eq("id", itemId);
  if (error) {
    return NextResponse.json(
      { error: "Gagal menghapus barang." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
