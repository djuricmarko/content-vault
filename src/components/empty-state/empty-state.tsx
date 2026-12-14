import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import styles from "./empty-state.module.css";

interface Props {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.iconWrap} aria-hidden="true">
        <Icon size={22} strokeWidth={1.75} />
      </div>
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
