import type { SupabaseClient } from "@supabase/supabase-js";
import { FAQ_ITEMS } from "@/lib/data";

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

interface FaqRow {
  id: number;
  pertanyaan: string;
  jawaban: string;
  urutan: number;
  aktif: boolean;
}

export async function loadFaq(sb: SupabaseClient): Promise<FaqItem[]> {
  const select = () =>
    sb
      .from("faq")
      .select("id,pertanyaan,jawaban,urutan,aktif")
      .eq("aktif", true)
      .order("urutan", { ascending: true })
      .order("id", { ascending: true });

  const first = await select();
  if (first.error) {
    console.error("[supabase] gagal memuat FAQ:", first.error.message);
    return FAQ_ITEMS.map(([question, answer], index) => ({
      id: index + 1,
      question,
      answer,
    }));
  }

  const rows = (first.data ?? []) as FaqRow[];
  if (rows.length) {
    return rows.map((row) => ({
      id: Number(row.id),
      question: row.pertanyaan,
      answer: row.jawaban,
    }));
  }

  const { error } = await sb.from("faq").insert(
    FAQ_ITEMS.map(([pertanyaan, jawaban], index) => ({
      pertanyaan,
      jawaban,
      urutan: index + 1,
      aktif: true,
    })),
  );
  if (error) {
    console.error("[supabase] gagal menyemai FAQ:", error.message);
    return FAQ_ITEMS.map(([question, answer], index) => ({
      id: index + 1,
      question,
      answer,
    }));
  }

  const seeded = await select();
  if (seeded.error) {
    console.error("[supabase] gagal memuat FAQ:", seeded.error.message);
    return [];
  }
  return ((seeded.data ?? []) as FaqRow[]).map((row) => ({
    id: Number(row.id),
    question: row.pertanyaan,
    answer: row.jawaban,
  }));
}

export async function persistFaqItems(
  sb: SupabaseClient,
  items: FaqItem[],
): Promise<void> {
  const keptIds = items
    .filter((item) => item.id > 0)
    .map((item) => item.id);

  const { data: existing, error: existingError } = await sb
    .from("faq")
    .select("id");
  if (existingError) {
    throw new Error(`[supabase] gagal memuat FAQ: ${existingError.message}`);
  }

  const removed = ((existing ?? []) as Array<{ id: number }>)
    .map((row) => Number(row.id))
    .filter((id) => !keptIds.includes(id));

  if (removed.length) {
    const { error } = await sb.from("faq").delete().in("id", removed);
    if (error) {
      throw new Error(`[supabase] gagal menghapus FAQ: ${error.message}`);
    }
  }

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    if (item.id <= 0) continue;

    const { error } = await sb
      .from("faq")
      .update({
        pertanyaan: item.question,
        jawaban: item.answer,
        urutan: index + 1,
        aktif: true,
      })
      .eq("id", item.id);
    if (error) {
      throw new Error(`[supabase] gagal memperbarui FAQ: ${error.message}`);
    }
  }

  const newRows = items
    .map((item, index) => ({ item, urutan: index + 1 }))
    .filter(({ item }) => item.id <= 0)
    .map(({ item, urutan }) => ({
      pertanyaan: item.question,
      jawaban: item.answer,
      urutan,
      aktif: true,
    }));

  if (newRows.length) {
    const { error } = await sb.from("faq").insert(newRows);
    if (error) {
      throw new Error(`[supabase] gagal menambah FAQ: ${error.message}`);
    }
  }
}
