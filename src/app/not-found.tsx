import { FileQuestion } from "lucide-react";
import { AuthCard } from "@/components/auth-card";
import { ButtonLink } from "@/components/button";

export default function NotFound() {
  return (
    <AuthCard
      icon={FileQuestion}
      title="Page not found"
      description="This page doesn't exist, or it belongs to someone else. Check the link, or head back to your entries."
    >
      <ButtonLink href="/dashboard" style={{ height: "2.5rem" }}>
        Go to your entries
      </ButtonLink>
    </AuthCard>
  );
}
