import { cookies } from "next/headers";
import { DashboardLayout } from "@/components/shared/dashboard-layout";
import type { ReactNode } from "react";

import { ConsultantNavigation } from "@/components/consultant/consultant-navigation";
import { ConsultantUserMenu } from "@/components/consultant/consultant-user-menu";
import { DashboardBrand } from "@/components/consultant/dashboard-brand";
import { requireRole } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function ConsultantLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { profile } = await requireRole("consultant");
  const fullName = `${profile.first_name} ${profile.last_name}`.trim();

  const initialOpen = (await cookies()).get("apm_sidebar")?.value !== "closed";
  return (
    <DashboardLayout initialOpen={initialOpen} brand={<DashboardBrand />}
      userMenu={<ConsultantUserMenu avatarPath={profile.avatar_path} fullName={fullName} userId={profile.user_id} />}
      navigation={<ConsultantNavigation />} mobileNavigation={<ConsultantNavigation mobile />}>
      {children}
    </DashboardLayout>
  );
}
