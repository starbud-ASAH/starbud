import { Suspense } from "react";
import { MenuForm } from "@/components/admin/MenuForm";

async function EditMenuContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MenuForm menuId={Number(id)} />;
}

export default function AdminEditMenuPage({
  params,
}: PageProps<"/admin/menu/edit/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="pg">
          <p style={{ color: "#57534e", fontSize: 12 }}>Memuat data menu…</p>
        </div>
      }
    >
      <EditMenuContent params={params} />
    </Suspense>
  );
}
