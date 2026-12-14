import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CircleCheck, FileText, Image as ImageIcon, ListTodo, Search } from "lucide-react";
import { Logo } from "@/components/logo";
import { SignInForm } from "@/components/login-form";
import { getAuthenticatedUser } from "@/lib/auth";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}: ${SITE_TAGLINE}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const features = [
  { icon: FileText, text: "A focused rich-text editor with headings, quotes and code" },
  { icon: ListTodo, text: "Checklists and images right inside your notes" },
  { icon: Search, text: "Find anything instantly with ⌘K full-text search" },
];

export default async function SignInPage() {
  const { user } = await getAuthenticatedUser();
  if (user) redirect("/dashboard");

  return (
    <div className={styles.page}>
      <main id="content" className={styles.formPanel}>
        <div className={styles.formInner}>
          <div className={styles.brand}>
            <span className={styles.brandMark}>
              <Logo size={14} />
            </span>
            {SITE_NAME}
          </div>
          <div className={styles.heading}>
            <h1 className={styles.title}>Welcome to {SITE_NAME}</h1>
            <p className={styles.subtitle}>Sign in or create an account. No password needed.</p>
          </div>
          <SignInForm />
        </div>
      </main>

      <aside className={styles.showcase} aria-label="About Content Vault">
        <div className={styles.showcaseInner}>
          <h2 className={styles.showcaseTitle}>{SITE_TAGLINE}</h2>
          <ul className={styles.features}>
            {features.map(({ icon: Icon, text }) => (
              <li key={text}>
                <Icon size={16} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
          <AppPreview />
        </div>
      </aside>
    </div>
  );
}

/** Decorative, static sketch of the app UI. */
function AppPreview() {
  return (
    <div className={styles.preview} aria-hidden="true">
      <div className={styles.previewSidebar}>
        <span className={styles.previewSearch} />
        {["Ideas", "Recipes", "Work notes", "Travel"].map((label, index) => (
          <span key={label} className={styles.previewNav} data-active={index === 0 || undefined}>
            <span className={styles.previewDot} />
            {label}
          </span>
        ))}
      </div>
      <div className={styles.previewDoc}>
        <span className={styles.previewTitle}>Weekend project ideas</span>
        <span className={styles.previewChip}>Ideas</span>
        <span className={styles.previewLine} style={{ width: "92%" }} />
        <span className={styles.previewLine} style={{ width: "78%" }} />
        <span className={styles.previewTask}>
          <CircleCheck size={12} /> Sketch the bookshelf
        </span>
        <span className={styles.previewTask}>
          <span className={styles.previewBox} /> Buy walnut boards
        </span>
        <span className={styles.previewImage}>
          <ImageIcon size={18} />
        </span>
      </div>
    </div>
  );
}
