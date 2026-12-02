import { cookies } from "next/headers";
import { DashboardLayout } from "@/components/shared/dashboard-layout";
import type { ReactNode } from "react";

import { AdminNavigation } from "@/components/admin/admin-navigation";
import { AdminUserMenu } from "@/components/admin/admin-user-menu";
import { DashboardBrand } from "@/components/consultant/dashboard-brand";
import { requireRole } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { profile } = await requireRole("admin");
  const fullName = `${profile.first_name} ${profile.last_name}`.trim();

  const initialOpen = (await cookies()).get("apm_sidebar")?.value !== "closed";
  return (
    <DashboardLayout initialOpen={initialOpen} brand={<DashboardBrand />}
      userMenu={<AdminUserMenu avatarPath={profile.avatar_path} fullName={fullName} userId={profile.user_id} />}
      navigation={<AdminNavigation />} mobileNavigation={<AdminNavigation mobile />}>
      {children}
    </DashboardLayout>
  );
}
