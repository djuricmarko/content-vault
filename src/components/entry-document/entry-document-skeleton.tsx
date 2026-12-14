import { EditorSkeleton } from "@/components/entry-editor/entry-editor";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/skeleton";
import styles from "./entry-document.module.css";

export function EntryDocumentSkeleton() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: "Loading…" }]} />
      <div className={styles.document} aria-busy="true">
        <Skeleton width="55%" height="2.25rem" />
        <div className={styles.meta}>
          <Skeleton width="7rem" height="1.5rem" radius="var(--radius-full)" />
        </div>
        <EditorSkeleton />
      </div>
    </>
  );
}
