import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import styles from "./auth-card.module.css";

interface Props {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children?: ReactNode;
}

/** Centered single-card layout for onboarding, auth errors and status pages. */
export function AuthCard({ title, description, icon: Icon, children }: Props) {
  return (
    <main id="content" className={styles.page}>
      <div className={styles.card}>
        {Icon ? (
          <div className={styles.icon} aria-hidden="true">
            <Icon size={22} />
          </div>
        ) : (
          <span className={styles.brandMark} aria-hidden="true">
            <Logo size={14} />
          </span>
        )}
        <div className={styles.heading}>
          <h1 className={styles.title}>{title}</h1>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {children}
      </div>
    </main>
  );
}
