"use client";

import { useEffect, useRef, useState, useTransition, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import type { Editor } from "@tiptap/react";
import { Menu } from "@base-ui/react/menu";
import { Ellipsis, Trash2 } from "lucide-react";
import { createEntry } from "@/actions/createEntry";
import { deleteEntry } from "@/actions/deleteEntry";
import { updateEntry } from "@/actions/updateEntry";
import type { ShellCategory } from "@/components/app-shell";
import { Button } from "@/components/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EditorSkeleton } from "@/components/entry-editor/entry-editor";
import { useIsMac } from "@/components/kbd";
import { MenuContent, MenuItem, MenuLabel, MenuSeparator } from "@/components/menu";
import { PageHeader } from "@/components/page-header";
import { useToast } from "@/components/toast";
import type { EntryDetail } from "@/lib/data/entries";
import { hasMeaningfulContent as hasText, withoutTrailingParagraphs } from "@/lib/text";
import { TITLE_MAX_LENGTH } from "@/lib/validation";
import { formatDateTime, formatRelativeTime } from "@/utils/time";
import { CategorySelect } from "./category-select";
import { useUnsavedChangesGuard } from "./use-unsaved-changes-guard";
import styles from "./entry-document.module.css";

const EntryEditor = dynamic(() => import("@/components/entry-editor/entry-editor"), {
  ssr: false,
  loading: () => <EditorSkeleton />,
});

interface Props {
  entry?: EntryDetail;
  categories: ShellCategory[];
  defaultCategoryId: string;
}

interface Snapshot {
  title: string;
  categoryId: string;
  content: string;
}

export function EntryDocument({ entry, categories, defaultCategoryId }: Props) {
  const router = useRouter();
  const toastManager = useToast();
  const isMac = useIsMac();
  const isNew = !entry;

  const [title, setTitle] = useState(entry?.title ?? "");
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [content, setContent] = useState(entry?.content ?? "");
  // The editor normalizes stored HTML, so the baseline is captured from it once it's ready.
  const [baseline, setBaseline] = useState<Snapshot | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(entry?.updatedAt ?? null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isSaving, startSave] = useTransition();
  const [isDeleting, startDelete] = useTransition();
  const editorRef = useRef<Editor | null>(null);
  const titleRef = useRef<HTMLTextAreaElement | null>(null);

  const category = categories.find((item) => item.id === categoryId) ?? categories[0];
  const isDirty = isNew
    ? title.trim().length > 0 || hasText(content)
    : baseline !== null &&
      (title !== baseline.title || categoryId !== baseline.categoryId || withoutTrailingParagraphs(content) !== withoutTrailingParagraphs(baseline.content));
  const canSave = !isSaving && title.trim().length > 0 && hasText(content) && (isNew || isDirty);

  useUnsavedChangesGuard(isDirty && !isSaving && !isDeleting);

  function handleEditorReady(editor: Editor, html: string) {
    editorRef.current = editor;
    setContent(html);
    setBaseline({ title: entry?.title ?? "", categoryId: defaultCategoryId, content: html });
    if (isNew) titleRef.current?.focus();
  }

  function save() {
    if (!canSave) return;
    const snapshot: Snapshot = { title: title.trim(), categoryId, content };
    setError(null);

    startSave(async () => {
      if (isNew) {
        const result = await createEntry(snapshot);
        if (!result.success || !result.id) {
          setError(result.error ?? "Failed to create entry.");
          return;
        }
        setBaseline(snapshot);
        toastManager.add({ type: "success", title: "Entry created" });
        router.replace(`/dashboard/entry/${result.id}`);
        return;
      }

      const result = await updateEntry({ id: entry.id, ...snapshot });
      if (!result.success) {
        setError(result.error ?? "Failed to save entry.");
        return;
      }
      setTitle(snapshot.title);
      setBaseline(snapshot);
      setLastSavedAt(result.updatedAt ? new Date(result.updatedAt) : new Date());
    });
  }

  function handleDelete() {
    if (!entry) return;
    startDelete(async () => {
      const result = await deleteEntry(entry.id);
      if (!result.success) {
        setError(result.error ?? "Failed to delete entry.");
        setConfirmDelete(false);
        return;
      }
      toastManager.add({ type: "success", title: "Entry deleted" });
      router.push(`/dashboard/category/${entry.categoryId}`);
    });
  }

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        save();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const resizeTitle = (element: HTMLTextAreaElement | null) => {
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };

  function handleTitleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" || (event.key === "ArrowDown" && !event.shiftKey)) {
      event.preventDefault();
      editorRef.current?.commands.focus("start");
    }
  }

  const status = isSaving
    ? "Saving…"
    : isDirty
      ? isNew
        ? "Draft, not saved"
        : "Unsaved changes"
      : lastSavedAt
        ? `Saved ${formatRelativeTime(lastSavedAt)}`
        : "";

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "All entries", href: "/dashboard" },
          { label: category.name, href: `/dashboard/category/${category.id}`, icon: category.icon },
          { label: title.trim() || (isNew ? "New entry" : "Untitled") },
        ]}
        actions={
          <>
            <span className={styles.status} role="status" aria-live="polite" data-dirty={isDirty || undefined}>
              {status}
            </span>
            {entry && (
              <Menu.Root>
                <Menu.Trigger render={<Button variant="ghost" size="icon" aria-label="Entry options" />}>
                  <Ellipsis size={16} aria-hidden="true" />
                </Menu.Trigger>
                <MenuContent align="end">
                  <MenuLabel>Created {formatDateTime(entry.createdAt)}</MenuLabel>
                  <MenuSeparator />
                  <MenuItem icon={Trash2} destructive onClick={() => setConfirmDelete(true)}>
                    Delete entry
                  </MenuItem>
                </MenuContent>
              </Menu.Root>
            )}
            <Button size="sm" onClick={save} disabled={!canSave} title={`Save (${isMac ? "⌘" : "Ctrl+"}S)`}>
              {isSaving ? "Saving…" : isNew ? "Create entry" : "Save"}
            </Button>
          </>
        }
      />

      <main id="content" className={styles.document}>
        <label htmlFor="entry-title" className="sr-only">
          Title
        </label>
        <textarea
          id="entry-title"
          ref={(element) => {
            titleRef.current = element;
            resizeTitle(element);
          }}
          className={styles.title}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value.replace(/\n/g, " "));
            resizeTitle(event.target);
          }}
          onKeyDown={handleTitleKeyDown}
          placeholder="Untitled"
          maxLength={TITLE_MAX_LENGTH}
          rows={1}
          spellCheck
        />

        <div className={styles.meta}>
          <CategorySelect categories={categories} value={categoryId} onValueChange={setCategoryId} />
          {entry && (
            <span className={styles.metaText} suppressHydrationWarning>
              Edited {formatRelativeTime(lastSavedAt ?? entry.updatedAt)}
            </span>
          )}
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <EntryEditor content={content} onChange={setContent} onReady={handleEditorReady} />
      </main>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${entry?.title ?? ""}”?`}
        description="The entry and any images in it will be permanently deleted. This can't be undone."
        confirmLabel="Delete entry"
        isPending={isDeleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
