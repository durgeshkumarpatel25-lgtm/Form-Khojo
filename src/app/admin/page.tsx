import React from "react";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Admin Control Center",
  description: "FormKhojo verification, source health, and automation admin panel.",
  path: "/admin",
  noIndex: true,
});

export default function AdminPage() {
  return <AdminDashboardClient />;
}
