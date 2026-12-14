import { EntryListSkeleton } from "@/components/entry-list";
import { PageBody, PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: "Loading…" }]} />
      <PageBody>
        <div style={{ display: "grid", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <Skeleton width="12rem" height="1.75rem" />
          <Skeleton width="20rem" height="1rem" />
        </div>
        <EntryListSkeleton />
      </PageBody>
    </>
  );
}
