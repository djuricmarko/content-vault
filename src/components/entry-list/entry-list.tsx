import Link from "next/link";
import { FileText } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import type { EntrySummary } from "@/lib/data/entries";
import type { EntriesView } from "@/lib/preferences";
import { formatDateTime, formatRelativeTime } from "@/utils/time";
import { EntryActions } from "./entry-actions";
import styles from "./entry-list.module.css";

interface Props {
  entries: EntrySummary[];
  view: EntriesView;
  showCategory?: boolean;
}

export function EntryList({ entries, view, showCategory = true }: Props) {
  if (view === "grid") {
    return (
      <ul className={styles.grid}>
        {entries.map((entry) => (
          <li key={entry.id} className={styles.card}>
            <Link href={`/dashboard/entry/${entry.id}`} className={styles.cardLink}>
              <h3 className={styles.cardTitle}>{entry.title}</h3>
              <p className={styles.cardExcerpt}>{entry.excerpt || "No preview available"}</p>
              <div className={styles.cardMeta}>
                {showCategory && <CategoryLabel entry={entry} />}
                <Timestamp date={entry.updatedAt} />
              </div>
            </Link>
            <EntryActions entryId={entry.id} title={entry.title} className={styles.cardActions} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={styles.list}>
      {entries.map((entry) => (
        <li key={entry.id} className={styles.row}>
          <Link href={`/dashboard/entry/${entry.id}`} className={styles.rowLink}>
            <FileText size={16} className={styles.rowIcon} aria-hidden="true" />
            <span className={styles.rowText}>
              <span className={styles.rowTitle}>{entry.title}</span>
              {entry.excerpt && <span className={styles.rowExcerpt}>{entry.excerpt}</span>}
            </span>
            {showCategory && <CategoryLabel entry={entry} />}
            <Timestamp date={entry.updatedAt} />
          </Link>
          <EntryActions entryId={entry.id} title={entry.title} className={styles.rowActions} />
        </li>
      ))}
    </ul>
  );
}

function CategoryLabel({ entry }: { entry: EntrySummary }) {
  return (
    <span className={styles.category}>
      <CategoryIcon name={entry.categoryIcon} size={14} />
      <span>{entry.categoryName}</span>
    </span>
  );
}

function Timestamp({ date }: { date: Date }) {
  return (
    <time dateTime={date.toISOString()} title={`Edited ${formatDateTime(date)}`} className={styles.time}>
      {formatRelativeTime(date)}
    </time>
  );
}
