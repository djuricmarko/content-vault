"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { Menu } from "@base-ui/react/menu";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { Tooltip } from "@base-ui/react/tooltip";
import {
  Bold,
  ChevronDown,
  Code,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  ListTodo,
  Loader2,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  SquareCode,
  Strikethrough,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useIsMac } from "@/components/kbd";
import { MenuContent, MenuItem } from "@/components/menu";
import { useToast } from "@/components/toast";
import { ToolbarButton } from "./toolbar-button";
import { useImageUpload } from "./use-image-upload";
import styles from "./entry-editor.module.css";

interface BlockType {
  label: string;
  icon: LucideIcon;
  isActive: (editor: Editor) => boolean;
  apply: (editor: Editor) => void;
}

const blockTypes: BlockType[] = [
  {
    label: "Text",
    icon: Pilcrow,
    isActive: (e) => e.isActive("paragraph"),
    apply: (e) => e.chain().focus().setParagraph().run(),
  },
  {
    label: "Heading 1",
    icon: Heading1,
    isActive: (e) => e.isActive("heading", { level: 1 }),
    apply: (e) => e.chain().focus().setHeading({ level: 1 }).run(),
  },
  {
    label: "Heading 2",
    icon: Heading2,
    isActive: (e) => e.isActive("heading", { level: 2 }),
    apply: (e) => e.chain().focus().setHeading({ level: 2 }).run(),
  },
  {
    label: "Heading 3",
    icon: Heading3,
    isActive: (e) => e.isActive("heading", { level: 3 }),
    apply: (e) => e.chain().focus().setHeading({ level: 3 }).run(),
  },
  {
    label: "Quote",
    icon: Quote,
    isActive: (e) => e.isActive("blockquote"),
    apply: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    label: "Code block",
    icon: SquareCode,
    isActive: (e) => e.isActive("codeBlock"),
    apply: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
];

export function Toolbar({ editor }: { editor: Editor }) {
  const toastManager = useToast();
  const mod = useIsMac() ? "⌘" : "Ctrl+";
  const { isUploading, inputRef, triggerUpload, handleFileChange } = useImageUpload({
    onSuccess: (url) => editor.chain().focus().setImage({ src: url }).run(),
    onError: (message) => toastManager.add({ type: "error", title: "Image upload failed", description: message }),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      blockLabel: blockTypes.findLast((type) => type.isActive(e))?.label ?? "Text",
      isBold: e.isActive("bold"),
      isItalic: e.isActive("italic"),
      isUnderline: e.isActive("underline"),
      isStrike: e.isActive("strike"),
      isCode: e.isActive("code"),
      isBulletList: e.isActive("bulletList"),
      isOrderedList: e.isActive("orderedList"),
      isTaskList: e.isActive("taskList"),
      isLeft: e.isActive({ textAlign: "left" }),
      isCenter: e.isActive({ textAlign: "center" }),
      isRight: e.isActive({ textAlign: "right" }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const activeBlock = blockTypes.find((type) => type.label === state.blockLabel) ?? blockTypes[0];
  const run = (command: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => () =>
    command(editor.chain().focus()).run();

  return (
    <Tooltip.Provider delay={400} closeDelay={0}>
      <BaseToolbar.Root className={styles.toolbar} aria-label="Formatting">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          onChange={handleFileChange}
          hidden
        />

        <BaseToolbar.Group className={styles.group}>
          <ToolbarButton label="Undo" shortcut={`${mod}Z`} onClick={run((c) => c.undo())} disabled={!state.canUndo}>
            <Undo2 size={16} />
          </ToolbarButton>
          <ToolbarButton label="Redo" shortcut={`${mod}⇧Z`} onClick={run((c) => c.redo())} disabled={!state.canRedo}>
            <Redo2 size={16} />
          </ToolbarButton>
        </BaseToolbar.Group>

        <BaseToolbar.Separator className={styles.separator} />

        <Menu.Root>
          <Menu.Trigger
            render={<BaseToolbar.Button className={`${styles.toolButton} ${styles.blockTrigger}`} />}
            aria-label={`Block type: ${activeBlock.label}`}
          >
            <activeBlock.icon size={16} aria-hidden="true" />
            <span className={styles.blockLabel}>{activeBlock.label}</span>
            <ChevronDown size={12} aria-hidden="true" />
          </Menu.Trigger>
          <MenuContent>
            {blockTypes.map((type) => (
              <MenuItem key={type.label} icon={type.icon} onClick={() => type.apply(editor)}>
                {type.label}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu.Root>

        <BaseToolbar.Separator className={styles.separator} />

        <BaseToolbar.Group className={styles.group}>
          <ToolbarButton label="Bold" shortcut={`${mod}B`} onClick={run((c) => c.toggleBold())} isActive={state.isBold}>
            <Bold size={16} />
          </ToolbarButton>
          <ToolbarButton label="Italic" shortcut={`${mod}I`} onClick={run((c) => c.toggleItalic())} isActive={state.isItalic}>
            <Italic size={16} />
          </ToolbarButton>
          <ToolbarButton
            label="Underline"
            shortcut={`${mod}U`}
            onClick={run((c) => c.toggleUnderline())}
            isActive={state.isUnderline}
            className={styles.hideOnMobile}
          >
            <Underline size={16} />
          </ToolbarButton>
          <ToolbarButton
            label="Strikethrough"
            onClick={run((c) => c.toggleStrike())}
            isActive={state.isStrike}
            className={styles.hideOnMobile}
          >
            <Strikethrough size={16} />
          </ToolbarButton>
          <ToolbarButton
            label="Inline code"
            shortcut={`${mod}E`}
            onClick={run((c) => c.toggleCode())}
            isActive={state.isCode}
            className={styles.hideOnMobile}
          >
            <Code size={16} />
          </ToolbarButton>
        </BaseToolbar.Group>

        <BaseToolbar.Separator className={styles.separator} />

        <BaseToolbar.Group className={styles.group}>
          <ToolbarButton label="Bulleted list" onClick={run((c) => c.toggleBulletList())} isActive={state.isBulletList}>
            <List size={16} />
          </ToolbarButton>
          <ToolbarButton label="Numbered list" onClick={run((c) => c.toggleOrderedList())} isActive={state.isOrderedList}>
            <ListOrdered size={16} />
          </ToolbarButton>
          <ToolbarButton label="Checklist" onClick={run((c) => c.toggleTaskList())} isActive={state.isTaskList}>
            <ListTodo size={16} />
          </ToolbarButton>
        </BaseToolbar.Group>

        <BaseToolbar.Separator className={`${styles.separator} ${styles.hideOnMobile}`} />

        <BaseToolbar.Group className={`${styles.group} ${styles.hideOnMobile}`}>
          <ToolbarButton label="Align left" onClick={run((c) => c.setTextAlign("left"))} isActive={state.isLeft}>
            <TextAlignStart size={16} />
          </ToolbarButton>
          <ToolbarButton label="Align center" onClick={run((c) => c.setTextAlign("center"))} isActive={state.isCenter}>
            <TextAlignCenter size={16} />
          </ToolbarButton>
          <ToolbarButton label="Align right" onClick={run((c) => c.setTextAlign("right"))} isActive={state.isRight}>
            <TextAlignEnd size={16} />
          </ToolbarButton>
        </BaseToolbar.Group>

        <BaseToolbar.Separator className={styles.separator} />

        <BaseToolbar.Group className={styles.group}>
          <ToolbarButton label={isUploading ? "Uploading image…" : "Insert image"} onClick={triggerUpload} disabled={isUploading}>
            {isUploading ? <Loader2 size={16} className={styles.spinning} /> : <ImagePlus size={16} />}
          </ToolbarButton>
          <ToolbarButton label="Divider" onClick={run((c) => c.setHorizontalRule())} className={styles.hideOnMobile}>
            <Minus size={16} />
          </ToolbarButton>
          <ToolbarButton
            label="Clear formatting"
            onClick={run((c) => c.unsetAllMarks().clearNodes())}
            className={styles.hideOnMobile}
          >
            <RemoveFormatting size={16} />
          </ToolbarButton>
        </BaseToolbar.Group>
      </BaseToolbar.Root>
    </Tooltip.Provider>
  );
}
