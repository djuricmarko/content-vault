import { FileQuestion } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { PageBody, PageHeader } from "@/components/page-header";

export default function DashboardNotFound() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: "Not found" }]} />
      <PageBody>
        <EmptyState
          icon={FileQuestion}
          title="We couldn't find that"
          description="It may have been deleted, or the link is wrong."
          action={<ButtonLink href="/dashboard">Back to all entries</ButtonLink>}
        />
      </PageBody>
    </>
  );
}
