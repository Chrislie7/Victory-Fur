import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const { data: notifications, error } = await supabase
    .from("notifications")
    .select("*")
    .order("is_read", { ascending: true })
    .order("id", { ascending: false })
    .limit(30);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const unreadCount = (notifications || []).filter((n) => !n.is_read).length;

  return NextResponse.json({
    notifications: notifications || [],
    unreadCount,
  });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  if (body.id) {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", Number(body.id));
  } else {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);
  }

  return NextResponse.json({ ok: true });
}
