import { EntryListSkeleton } from "@/components/entry-list";
import { PageBody, PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeader />
      <PageBody>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
          <Skeleton width="12rem" height="2rem" />
          <Skeleton width="10rem" height="2rem" radius="var(--radius-md)" />
        </div>
        <EntryListSkeleton />
      </PageBody>
    </>
  );
}
