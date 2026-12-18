import type { SupabaseClient } from "@supabase/supabase-js";

export async function loadActivityLogs(
  sb: SupabaseClient,
): Promise<string[]> {
  const { data, error } = await sb
    .from("activity_logs")
    .select("pesan")
    .order("dibuat_pada", { ascending: false })
    .limit(20);

  if (error) {
    console.error("[supabase] gagal memuat log:", error.message);
    return [];
  }

  return ((data ?? []) as Array<{ pesan: string }>).map((row) => row.pesan);
}

export async function persistActivityLog(
  sb: SupabaseClient,
  message: string,
): Promise<void> {
  const { error } = await sb.from("activity_logs").insert({ pesan: message });
  if (error) {
    console.error("[supabase] gagal menyimpan log:", error.message);
  }
}
