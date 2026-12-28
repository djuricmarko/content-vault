"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Menu, PanelLeftOpen } from "lucide-react";
import { useAppShell } from "@/components/app-shell";
import { CategoryIcon } from "@/components/category-icon";
import styles from "./page-header.module.css";

export interface Crumb {
  label: string;
  href?: string;
  icon?: string;
}

interface Props {
  /** Leave empty when the page title already says where you are. */
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
}

export function PageHeader({ breadcrumbs = [], actions }: Props) {
  const { sidebarOpen, toggleSidebar, openDrawer } = useAppShell();

  return (
    <header className={styles.header}>
      <button type="button" className={`${styles.toggle} ${styles.mobileOnly}`} onClick={openDrawer} aria-label="Open navigation">
        <Menu size={16} aria-hidden="true" />
      </button>
      {!sidebarOpen && (
        <button
          type="button"
          className={`${styles.toggle} ${styles.desktopOnly}`}
          onClick={toggleSidebar}
          aria-label="Expand sidebar"
          title="Expand sidebar (Ctrl+\)"
        >
          <PanelLeftOpen size={16} aria-hidden="true" />
        </button>
      )}

      {breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
          <ol>
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              const content = (
                <>
                  {crumb.icon && <CategoryIcon name={crumb.icon} size={14} />}
                  <span className={styles.crumbLabel}>{crumb.label}</span>
                </>
              );

              return (
                <Fragment key={`${crumb.label}-${index}`}>
                  <li className={`${styles.crumb} ${isLast ? styles.current : styles.ancestor}`}>
                    {crumb.href && !isLast ? (
                      <Link href={crumb.href} className={styles.crumbLink}>
                        {content}
                      </Link>
                    ) : (
                      <span className={styles.crumbLink} aria-current={isLast ? "page" : undefined}>
                        {content}
                      </span>
                    )}
                  </li>
                  {!isLast && (
                    <li aria-hidden="true" className={`${styles.separator} ${styles.ancestor}`}>
                      <ChevronRight size={14} />
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ol>
        </nav>
      )}

      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
