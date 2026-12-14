"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { Bold, Code, Italic, Strikethrough, Underline } from "lucide-react";
import styles from "./entry-editor.module.css";

const marks = [
  { name: "bold", label: "Bold", icon: Bold, toggle: (e: Editor) => e.chain().focus().toggleBold().run() },
  { name: "italic", label: "Italic", icon: Italic, toggle: (e: Editor) => e.chain().focus().toggleItalic().run() },
  { name: "underline", label: "Underline", icon: Underline, toggle: (e: Editor) => e.chain().focus().toggleUnderline().run() },
  { name: "strike", label: "Strikethrough", icon: Strikethrough, toggle: (e: Editor) => e.chain().focus().toggleStrike().run() },
  { name: "code", label: "Inline code", icon: Code, toggle: (e: Editor) => e.chain().focus().toggleCode().run() },
] as const;

/** Inline formatting that appears above a text selection. */
export function BubbleToolbar({ editor }: { editor: Editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => Object.fromEntries(marks.map((mark) => [mark.name, e.isActive(mark.name)])),
  });

  return (
    <div className={styles.bubble} role="toolbar" aria-label="Text formatting">
      {marks.map(({ name, label, icon: Icon, toggle }) => (
        <button
          key={name}
          type="button"
          className={styles.toolButton}
          aria-label={label}
          aria-pressed={active[name]}
          data-active={active[name] || undefined}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => toggle(editor)}
        >
          <Icon size={15} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
