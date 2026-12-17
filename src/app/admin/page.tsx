import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/admin-app";
import { AuthScreen } from "@/components/admin/auth-forms";
import { adminExists, getSessionUser } from "@/lib/auth";
import { ensureSeed } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة التحكم | باور هوم جيم",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await ensureSeed();
  const exists = await adminExists();
  if (!exists) return <AuthScreen initial="setup" />;
  const user = await getSessionUser();
  if (!user) return <AuthScreen initial="login" />;
  return <AdminApp username={user.username} />;
}
