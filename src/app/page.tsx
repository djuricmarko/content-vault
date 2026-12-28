import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Check, FileText, ListTodo, Search } from "lucide-react";
import { BookshelfSketch } from "@/components/bookshelf-sketch";
import { CategoryIcon } from "@/components/category-icon";
import { Kbd, ModKey } from "@/components/kbd";
import { Logo } from "@/components/logo";
import { SignInForm } from "@/components/login-form";
import { getAuthenticatedUser } from "@/lib/auth";
import { SITE_DESCRIPTION, SITE_HEADLINE, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}: ${SITE_TAGLINE}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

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
            <h1 className={styles.title}>Sign in to {SITE_NAME}</h1>
            <p className={styles.subtitle}>New or returning, no password needed</p>
          </div>
          <SignInForm />
        </div>
      </main>

      <aside className={styles.showcase} aria-label="About Content Vault">
        <div className={styles.showcaseInner}>
          <h2 className={styles.showcaseTitle}>{SITE_HEADLINE}</h2>
          <ul className={styles.features}>
            <li>
              <FileText size={16} aria-hidden="true" />
              Rich text with headings, quotes and code
            </li>
            <li>
              <ListTodo size={16} aria-hidden="true" />
              Checklists and images inside your notes
            </li>
            <li>
              <Search size={16} aria-hidden="true" />
              Full-text search from anywhere
              <span className={styles.shortcut}>
                <ModKey />
                <Kbd>K</Kbd>
              </span>
            </li>
          </ul>
          <AppPreview />
        </div>
      </aside>
    </div>
  );
}

const previewCategories = [
  { name: "Ideas", icon: "lightbulb", count: 3 },
  { name: "Reading list", icon: "book", count: 2 },
  { name: "Recipes", icon: "utensils", count: 2 },
  { name: "Travel", icon: "plane", count: 2 },
  { name: "Work notes", icon: "briefcase", count: 3 },
];

const previewTasks = [
  { label: "Measure the hallway", done: true },
  { label: "Sketch the shelves", done: true },
  { label: "Order walnut boards", done: false },
];

/** Decorative, static view of one entry in the app. */
function AppPreview() {
  return (
    <div className={styles.preview} aria-hidden="true">
      <div className={styles.previewSidebar}>
        <span className={styles.previewSearch}>
          <Search size={14} />
          Search
        </span>
        {previewCategories.map(({ name, icon, count }, index) => (
          <span key={name} className={styles.previewNav} data-active={index === 0 || undefined}>
            <CategoryIcon name={icon} size={14} />
            <span>{name}</span>
            <span className={styles.previewCount}>{count}</span>
          </span>
        ))}
      </div>
      <div className={styles.previewDoc}>
        <span className={styles.previewTitle}>Walnut bookshelf for the hallway</span>
        <p className={styles.previewText}>
          Two shelves, 160 cm wide and 85 cm tall, so it fits under the window. Leave one bay open for the storage box.
        </p>
        <div className={styles.previewTasks}>
          {previewTasks.map(({ label, done }) => (
            <span key={label} className={styles.previewTask} data-done={done || undefined}>
              <span className={styles.previewBox}>{done && <Check size={12} />}</span>
              {label}
            </span>
          ))}
        </div>
        <div className={styles.previewImage}>
          <BookshelfSketch />
        </div>
      </div>
    </div>
  );
}
