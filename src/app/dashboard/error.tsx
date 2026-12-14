"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button, ButtonLink } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { PageBody, PageHeader } from "@/components/page-header";

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageHeader breadcrumbs={[{ label: "Something went wrong" }]} />
      <PageBody>
        <EmptyState
          icon={TriangleAlert}
          title="Something went wrong"
          description="We couldn't load this page. It's probably temporary. Try again in a moment."
          action={
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <Button onClick={reset}>Try again</Button>
              <ButtonLink href="/dashboard" variant="secondary">
                All entries
              </ButtonLink>
            </div>
          }
        />
      </PageBody>
    </>
  );
}
