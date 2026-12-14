"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { deleteCategory } from "@/actions/deleteCategory";
import { CategoryDialog } from "@/components/category-dialog";
import { CommandPalette } from "@/components/command-palette";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Sheet } from "@/components/sheet";
import { SettingsDialog } from "@/components/settings-dialog";
import { useToast } from "@/components/toast";
import type { Viewer } from "@/lib/data/profile";
import { SIDEBAR_COOKIE, setPreferenceCookie } from "@/lib/preferences";
import { AppShellContext, type ShellCategory } from "./app-shell-context";
import styles from "./app-shell.module.css";

interface Props {
  viewer: Viewer;
  defaultSidebarOpen: boolean;
  sidebar: ReactNode;
  children: ReactNode;
}

export function AppShell({ viewer, defaultSidebarOpen, sidebar, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const toastManager = useToast();

  const [sidebarOpen, setSidebarOpen] = useState(defaultSidebarOpen);
  // The drawer remembers the path it was opened on, so any navigation closes it without an effect.
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [categoryDialog, setCategoryDialog] = useState<{ open: boolean; category?: ShellCategory }>({ open: false });
  const [pendingDelete, setPendingDelete] = useState<ShellCategory | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const drawerOpen = drawerPath === pathname;

  function toggleSidebar() {
    const next = !sidebarOpen;
    setSidebarOpen(next);
    setPreferenceCookie(SIDEBAR_COOKIE, next ? "1" : "0");
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "\\") {
        event.preventDefault();
        toggleSidebar();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  function handleDeleteCategory() {
    if (!pendingDelete) return;
    const category = pendingDelete;

    startDeleteTransition(async () => {
      const result = await deleteCategory(category.id);
      if (!result.success) {
        setDeleteError(result.error ?? "Failed to delete category.");
        return;
      }
      setPendingDelete(null);
      toastManager.add({ type: "success", title: `Deleted “${category.name}”` });
      const viewingDeletedEntry = result.deletedEntryIds?.some((id) => pathname === `/dashboard/entry/${id}`);
      if (pathname.startsWith(`/dashboard/category/${category.id}`) || viewingDeletedEntry) {
        router.push("/dashboard");
      }
    });
  }

  const contextValue = {
    sidebarOpen,
    toggleSidebar,
    openDrawer: () => setDrawerPath(pathname),
    openPalette: () => setPaletteOpen(true),
    openSettings: () => setSettingsOpen(true),
    openCategoryDialog: (category?: ShellCategory) => setCategoryDialog({ open: true, category }),
    confirmDeleteCategory: (category: ShellCategory) => {
      setDeleteError(null);
      setPendingDelete(category);
    },
  };

  return (
    <AppShellContext.Provider value={contextValue}>
      <div className={styles.shell} data-sidebar={sidebarOpen ? "open" : "closed"}>
        <aside className={styles.sidebar} aria-label="Sidebar" inert={!sidebarOpen}>
          <div className={styles.sidebarInner}>{sidebar}</div>
        </aside>
        <Sheet open={drawerOpen} onOpenChange={(open) => setDrawerPath(open ? pathname : null)} label="Navigation">
          {sidebar}
        </Sheet>
        <div className={styles.main}>{children}</div>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} viewer={viewer} />
      <CategoryDialog
        open={categoryDialog.open}
        category={categoryDialog.category}
        onOpenChange={(open) => setCategoryDialog((state) => ({ ...state, open }))}
      />
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Delete “${pendingDelete?.name ?? ""}”?`}
        description="This permanently deletes the category and every entry in it. This can't be undone."
        confirmLabel="Delete category"
        isPending={isDeleting}
        error={deleteError}
        onConfirm={handleDeleteCategory}
      />
    </AppShellContext.Provider>
  );
}
