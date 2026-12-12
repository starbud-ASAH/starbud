import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminPanelShell } from "@/components/admin/AdminPanelShell";
import { getAdminSession } from "@/lib/server/auth";

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin");
  return <AdminPanelShell>{children}</AdminPanelShell>;
}
