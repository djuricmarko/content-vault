"use client";

import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { BubbleToolbar } from "./bubble-toolbar";
import { Toolbar } from "./toolbar";
import styles from "./entry-editor.module.css";

interface Props {
  content: string;
  onChange: (html: string) => void;
  /** Called once with the editor and its normalized HTML, which is the "saved" baseline. */
  onReady?: (editor: Editor, html: string) => void;
}

// Default export: loaded with next/dynamic and ssr: false, because Tiptap needs the DOM.
export default function EntryEditor({ content, onChange, onReady }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      TextStyleKit,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: "Start writing, or use the toolbar to add headings, lists and images…" }),
    ],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: styles.prose,
        "aria-label": "Entry content",
        "aria-multiline": "true",
        role: "textbox",
      },
    },
    onCreate: ({ editor: created }) => onReady?.(created, created.getHTML()),
    onUpdate: ({ editor: updated }) => onChange(updated.getHTML()),
  });

  if (!editor) return <EditorSkeleton />;

  return (
    <div className={styles.editor}>
      <Toolbar editor={editor} />
      <BubbleMenu
        editor={editor}
        className={styles.bubbleMenu}
        options={{ placement: "top", offset: 8, flip: true }}
        shouldShow={({ editor: current, state }) =>
          !state.selection.empty && !current.isActive("image") && !current.isActive("codeBlock")
        }
      >
        <BubbleToolbar editor={editor} />
      </BubbleMenu>
      <div className={styles.contentArea}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

export function EditorSkeleton() {
  return (
    <div className={styles.editor} aria-busy="true" aria-label="Loading editor">
      <div className={`${styles.toolbar} ${styles.toolbarSkeleton}`} />
      <div className={styles.contentArea}>
        <div className={styles.lineSkeleton} style={{ width: "92%" }} />
        <div className={styles.lineSkeleton} style={{ width: "86%" }} />
        <div className={styles.lineSkeleton} style={{ width: "64%" }} />
      </div>
    </div>
  );
}
