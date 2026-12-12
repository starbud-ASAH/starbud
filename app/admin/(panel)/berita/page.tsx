import { redirect } from "next/navigation";
import { AdminNewsManager } from "@/components/admin/AdminNewsManager";
import { loadNews, type NewsArticle } from "@/lib/repositories/news";
import { getAdminSession } from "@/lib/server/auth";
import { supabaseAdmin } from "@/lib/server/supabase-admin";

export default async function AdminNewsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin");

  let items: NewsArticle[] = [];
  let failed = false;
  try {
    items = await loadNews(supabaseAdmin);
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <AdminNewsManager
        initialItems={[]}
        initialError="Gagal memuat berita dari server."
      />
    );
  }

  return <AdminNewsManager initialItems={items} />;
}
