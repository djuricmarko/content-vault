import { Skeleton } from "@/components/skeleton";
import styles from "./sidebar.module.css";

export function SidebarSkeleton() {
  return (
    <div className={styles.sidebar} aria-busy="true" aria-label="Loading navigation">
      <div className={styles.header}>
        <Skeleton width="60%" height="1.25rem" />
      </div>
      <div className={styles.quickActions}>
        <Skeleton height="2rem" radius="var(--radius-md)" />
        <Skeleton width="70%" height="1rem" />
        <Skeleton width="60%" height="1rem" />
      </div>
      <div className={styles.section}>
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} width={`${80 - index * 8}%`} height="1rem" />
        ))}
      </div>
    </div>
  );
}
