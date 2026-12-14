"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import {
  ChevronsUpDown,
  Ellipsis,
  Inbox,
  LogOut,
  PanelLeftClose,
  Pencil,
  Plus,
  Search,
  Settings,
  SquarePen,
  Trash2,
} from "lucide-react";
import { signOut } from "@/actions/signOut";
import { useAppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { CategoryIcon } from "@/components/category-icon";
import { Kbd, ModKey } from "@/components/kbd";
import { Logo } from "@/components/logo";
import { MenuContent, MenuItem, MenuLabel, MenuSeparator } from "@/components/menu";
import type { CategorySummary } from "@/lib/data/categories";
import type { Viewer } from "@/lib/data/profile";
import styles from "./sidebar.module.css";

interface Props {
  categories: CategorySummary[];
  viewer: Viewer;
}

export function SidebarNav({ categories, viewer }: Props) {
  const pathname = usePathname();
  const params = useParams<{ id?: string }>();
  const shell = useAppShell();
  const [isSigningOut, startSignOut] = useTransition();

  const activeCategoryId = pathname.startsWith("/dashboard/category/") ? params.id : undefined;
  const totalEntries = categories.reduce((sum, category) => sum + category.entryCount, 0);
  const newEntryHref = activeCategoryId ? `/dashboard/new?category=${activeCategoryId}` : "/dashboard/new";

  return (
    <nav className={styles.sidebar} aria-label="Main">
      <div className={styles.header}>
        <Link href="/dashboard" className={styles.brand}>
          <span className={styles.brandMark}>
            <Logo size={12} />
          </span>
          <span>Content Vault</span>
        </Link>
        <button
          type="button"
          className={`${styles.iconButton} ${styles.collapseButton}`}
          onClick={shell.toggleSidebar}
          aria-label="Collapse sidebar"
          title="Collapse sidebar (Ctrl+\)"
        >
          <PanelLeftClose size={16} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.quickActions}>
        <button type="button" className={styles.searchButton} onClick={shell.openPalette}>
          <Search size={15} aria-hidden="true" />
          <span>Search</span>
          <span className={styles.shortcut} aria-hidden="true">
            <ModKey />
            <Kbd>K</Kbd>
          </span>
        </button>
        <Link href={newEntryHref} className={styles.navItem}>
          <SquarePen size={15} aria-hidden="true" />
          <span className={styles.navLabel}>New entry</span>
        </Link>
        <Link
          href="/dashboard"
          className={styles.navItem}
          aria-current={pathname === "/dashboard" ? "page" : undefined}
        >
          <Inbox size={15} aria-hidden="true" />
          <span className={styles.navLabel}>All entries</span>
          <span className={styles.count}>{totalEntries}</span>
        </Link>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} id="categories-heading">
            Categories
          </h2>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => shell.openCategoryDialog()}
            aria-label="New category"
            title="New category"
          >
            <Plus size={15} aria-hidden="true" />
          </button>
        </div>

        {categories.length === 0 ? (
          <button type="button" className={styles.emptyCategories} onClick={() => shell.openCategoryDialog()}>
            <Plus size={14} aria-hidden="true" />
            Create your first category
          </button>
        ) : (
          <ul className={styles.list} aria-labelledby="categories-heading">
            {categories.map((category) => (
              <li key={category.id} className={styles.listItem}>
                <Link
                  href={`/dashboard/category/${category.id}`}
                  className={styles.navItem}
                  aria-current={activeCategoryId === category.id ? "page" : undefined}
                >
                  <CategoryIcon name={category.icon} size={15} />
                  <span className={styles.navLabel}>{category.name}</span>
                  <span className={styles.count}>{category.entryCount}</span>
                </Link>
                <Menu.Root>
                  <Menu.Trigger className={styles.itemMenuTrigger} aria-label={`Options for ${category.name}`}>
                    <Ellipsis size={15} aria-hidden="true" />
                  </Menu.Trigger>
                  <MenuContent align="start" side="right">
                    <MenuItem icon={Pencil} onClick={() => shell.openCategoryDialog(category)}>
                      Rename & change icon
                    </MenuItem>
                    <MenuSeparator />
                    <MenuItem icon={Trash2} destructive onClick={() => shell.confirmDeleteCategory(category)}>
                      Delete category
                    </MenuItem>
                  </MenuContent>
                </Menu.Root>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.footer}>
        <Menu.Root>
          <Menu.Trigger className={styles.userButton}>
            <Avatar name={viewer.name} src={viewer.avatarUrl} size={26} />
            <span className={styles.userText}>
              <span className={styles.userName}>{viewer.name}</span>
              <span className={styles.userEmail}>{viewer.email}</span>
            </span>
            <ChevronsUpDown size={14} className={styles.userChevron} aria-hidden="true" />
          </Menu.Trigger>
          <MenuContent side="top" align="start">
            <MenuLabel>{viewer.email}</MenuLabel>
            <MenuItem icon={Settings} onClick={shell.openSettings}>
              Settings
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={LogOut} disabled={isSigningOut} onClick={() => startSignOut(() => signOut())}>
              {isSigningOut ? "Signing out…" : "Sign out"}
            </MenuItem>
          </MenuContent>
        </Menu.Root>
      </div>
    </nav>
  );
}
