import { Suspense, type ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Sidebar, SidebarSkeleton } from "@/components/sidebar";
import { getViewer } from "@/lib/data/profile";
import { SIDEBAR_COOKIE } from "@/lib/preferences";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const [viewer, cookieStore] = await Promise.all([getViewer(), cookies()]);

  if (!viewer) redirect("/");
  if (!viewer.hasProfile) redirect("/auth/complete-profile");

  return (
    <AppShell
      viewer={viewer}
      defaultSidebarOpen={cookieStore.get(SIDEBAR_COOKIE)?.value !== "0"}
      sidebar={
        <Suspense fallback={<SidebarSkeleton />}>
          <Sidebar />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
