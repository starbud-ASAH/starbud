import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminPanelShell } from "@/components/admin/AdminPanelShell";
import { getAdminSessionFromBackend } from "@/lib/backend-ssr";

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await getAdminSessionFromBackend();
  if (!admin) redirect("/admin");
  return <AdminPanelShell>{children}</AdminPanelShell>;
}
