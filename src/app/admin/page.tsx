import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { getPortfolioData } from "@/lib/portfolio-data";
import {
  createSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";
import { requireAdminUser } from "@/lib/supabase/server";
import type { ContactMessageRecord } from "@/types/portfolio";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let admin: { email: string };
  try {
    admin = await requireAdminUser();
  } catch {
    redirect("/admin/login");
  }

  const initialData = await getPortfolioData();
  let initialMessages: ContactMessageRecord[] = [];

  if (isSupabaseAdminConfigured()) {
    const db = createSupabaseAdminClient();
    const { data } = await db
      .from("contact_messages")
      .select("id, full_name, email, message, ip_hash, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (data) {
      initialMessages = data.map((row) => ({
        id: String(row.id),
        fullName: String(row.full_name),
        email: String(row.email),
        message: String(row.message),
        ipHash: String(row.ip_hash ?? ""),
        isRead: Boolean(row.is_read),
        createdAt: String(row.created_at),
      }));
    }
  }

  return (
    <AdminDashboard
      initialData={initialData}
      initialMessages={initialMessages}
      adminEmail={admin.email}
    />
  );
}
