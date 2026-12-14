"use client";

import type { ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import styles from "./sheet.module.css";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  children: ReactNode;
}

/** Left-edge drawer used for navigation on small screens. */
export function Sheet({ open, onOpenChange, label, children }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup className={styles.popup} aria-label={label}>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
