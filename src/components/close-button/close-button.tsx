"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import styles from "./close-button.module.css";

interface Props {
  label?: string;
  className?: string;
}

export function CloseButton({ label = "Close", className }: Props) {
  return (
    <Dialog.Close className={className ? `${styles.closeButton} ${className}` : styles.closeButton} aria-label={label}>
      <X size={16} aria-hidden="true" />
    </Dialog.Close>
  );
}
