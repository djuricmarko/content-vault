"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { Ellipsis, ExternalLink, Trash2 } from "lucide-react";
import { deleteEntry } from "@/actions/deleteEntry";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { MenuContent, MenuItem, MenuSeparator } from "@/components/menu";
import { useToast } from "@/components/toast";
import styles from "./entry-list.module.css";

interface Props {
  entryId: string;
  title: string;
  className?: string;
}

export function EntryActions({ entryId, title, className }: Props) {
  const router = useRouter();
  const toastManager = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteEntry(entryId);
      if (!result.success) {
        setError(result.error ?? "Failed to delete entry.");
        return;
      }
      setConfirmOpen(false);
      toastManager.add({ type: "success", title: "Entry deleted" });
    });
  }

  return (
    <>
      <Menu.Root>
        <Menu.Trigger className={`${styles.actionsTrigger} ${className ?? ""}`} aria-label={`Options for ${title}`}>
          <Ellipsis size={16} aria-hidden="true" />
        </Menu.Trigger>
        <MenuContent align="end">
          <MenuItem icon={ExternalLink} onClick={() => router.push(`/dashboard/entry/${entryId}`)}>
            Open
          </MenuItem>
          <MenuSeparator />
          <MenuItem
            icon={Trash2}
            destructive
            onClick={() => {
              setError(null);
              setConfirmOpen(true);
            }}
          >
            Delete
          </MenuItem>
        </MenuContent>
      </Menu.Root>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete “${title}”?`}
        description="The entry and any images in it will be permanently deleted. This can't be undone."
        confirmLabel="Delete entry"
        isPending={isPending}
        error={error}
        onConfirm={handleDelete}
      />
    </>
  );
}
