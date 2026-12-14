import type { Metadata } from "next";
import { LinkIcon } from "lucide-react";
import { AuthCard } from "@/components/auth-card";
import { ButtonLink } from "@/components/button";

export const metadata: Metadata = {
  title: "Sign-in link problem",
};

export default function AuthErrorPage() {
  return (
    <AuthCard
      icon={LinkIcon}
      title="That sign-in link didn't work"
      description="It may have expired or already been used. Links are single-use and expire after an hour. Request a new one to continue."
    >
      <ButtonLink href="/" style={{ height: "2.5rem" }}>
        Back to sign in
      </ButtonLink>
    </AuthCard>
  );
}
