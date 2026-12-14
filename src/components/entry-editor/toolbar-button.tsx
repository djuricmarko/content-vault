"use client";

import type { ReactNode } from "react";
import { Toolbar } from "@base-ui/react/toolbar";
import { Tooltip } from "@base-ui/react/tooltip";
import styles from "./entry-editor.module.css";

interface Props {
  label: string;
  shortcut?: string;
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

/** Must render inside a Tooltip.Provider (one per toolbar, so tooltips open instantly after the first). */
export function ToolbarButton({ label, shortcut, onClick, isActive, disabled, className, children }: Props) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={
          <Toolbar.Button
            className={`${styles.toolButton} ${className ?? ""}`}
            aria-label={label}
            aria-pressed={isActive}
            data-active={isActive || undefined}
            disabled={disabled}
            onClick={onClick}
          />
        }
      >
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={6} className={styles.tooltipPositioner}>
          <Tooltip.Popup className={styles.tooltip}>
            {label}
            {shortcut && <span className={styles.tooltipShortcut}>{shortcut}</span>}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
