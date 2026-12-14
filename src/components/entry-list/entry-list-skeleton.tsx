import { Skeleton } from "@/components/skeleton";
import styles from "./entry-list.module.css";

export function EntryListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading entries">
      <div className={styles.toolbar}>
        <Skeleton width="5rem" height="0.875rem" />
        <Skeleton width="9rem" height="1.75rem" radius="var(--radius-md)" />
      </div>
      <ul className={styles.list}>
        {Array.from({ length: 7 }, (_, index) => (
          <li key={index} className={styles.row}>
            <div className={styles.rowLink}>
              <Skeleton width="1rem" height="1rem" />
              <span className={styles.rowText}>
                <Skeleton width={`${55 - (index % 3) * 10}%`} height="0.875rem" />
                <Skeleton width={`${85 - (index % 4) * 8}%`} height="0.75rem" />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
