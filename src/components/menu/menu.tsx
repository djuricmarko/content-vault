"use client";

import type { ComponentProps, ReactNode } from "react";
import { Menu } from "@base-ui/react/menu";
import type { LucideIcon } from "lucide-react";
import styles from "./menu.module.css";

interface ContentProps {
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
}

export function MenuContent({ children, side = "bottom", align = "start", sideOffset = 6 }: ContentProps) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} align={align} sideOffset={sideOffset} className={styles.positioner}>
        <Menu.Popup className={styles.popup}>{children}</Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  );
}

type ItemProps = ComponentProps<typeof Menu.Item> & {
  icon?: LucideIcon;
  destructive?: boolean;
};

export function MenuItem({ icon: Icon, destructive = false, children, className, ...props }: ItemProps) {
  return (
    <Menu.Item
      className={`${styles.item} ${destructive ? styles.destructive : ""} ${(className as string) ?? ""}`}
      {...props}
    >
      {Icon && <Icon size={15} aria-hidden="true" />}
      {children}
    </Menu.Item>
  );
}

export function MenuSeparator() {
  return <Menu.Separator className={styles.separator} />;
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <div className={styles.label}>{children}</div>;
}

export const MenuRoot = Menu.Root;
export const MenuTrigger = Menu.Trigger;
