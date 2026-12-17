import { redirect } from "next/navigation";
import { AdminNewsManager } from "@/components/admin/AdminNewsManager";
import { fetchBackendSsr, getAdminSessionFromBackend } from "@/lib/backend-ssr";
import type { NewsArticle } from "@/lib/types/news";

export default async function AdminNewsPage() {
  const admin = await getAdminSessionFromBackend();
  if (!admin) redirect("/admin");

  const data = await fetchBackendSsr<{ items?: NewsArticle[] }>(
    "/api/v1/admin/news",
  );
  if (!data) {
    return (
      <AdminNewsManager
        initialItems={[]}
        initialError="Gagal memuat berita dari server."
      />
    );
  }

  return <AdminNewsManager initialItems={data.items ?? []} />;
}
