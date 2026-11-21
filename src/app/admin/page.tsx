import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Administration — Fikracos", robots: { index: false } };

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/auth/login?next=/admin");
  if (!session.isAdmin) redirect("/");
  return <AdminDashboard adminEmail={session.email} adminName={session.staffName ?? null} />;
}
