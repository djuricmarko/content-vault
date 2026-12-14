import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
import { getViewer } from "@/lib/data/profile";
import { CompleteProfileForm } from "./complete-profile-form";

export const metadata: Metadata = {
  title: "Set up your profile",
};

export default async function CompleteProfilePage() {
  const viewer = await getViewer();

  if (!viewer) redirect("/");
  if (viewer.hasProfile) redirect("/dashboard");

  return (
    <AuthCard title="What should we call you?" description="Your name appears in the sidebar and on your account.">
      <CompleteProfileForm email={viewer.email} />
    </AuthCard>
  );
}
