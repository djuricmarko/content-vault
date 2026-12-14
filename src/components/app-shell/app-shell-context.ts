"use client";

import { createContext, useContext } from "react";

export interface ShellCategory {
  id: string;
  name: string;
  icon: string;
}

export interface AppShellContextValue {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  openDrawer: () => void;
  openPalette: () => void;
  openSettings: () => void;
  openCategoryDialog: (category?: ShellCategory) => void;
  confirmDeleteCategory: (category: ShellCategory) => void;
}

export const AppShellContext = createContext<AppShellContextValue | null>(null);

export function useAppShell() {
  const context = useContext(AppShellContext);
  if (!context) {
    throw new Error("useAppShell must be used within AppShell");
  }
  return context;
}
