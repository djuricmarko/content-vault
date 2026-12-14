import { getCategories } from "@/lib/data/categories";
import { getViewer } from "@/lib/data/profile";
import { SidebarNav } from "./sidebar-nav";

export async function Sidebar() {
  const [categories, viewer] = await Promise.all([getCategories(), getViewer()]);
  if (!viewer) return null;

  return <SidebarNav categories={categories} viewer={viewer} />;
}
