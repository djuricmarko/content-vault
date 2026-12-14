"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import styles from "./avatar.module.css";

interface Props {
  name: string;
  src: string | null;
  size?: number;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

export function Avatar({ name, src, size = 28 }: Props) {
  return (
    <BaseAvatar.Root className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {src && <BaseAvatar.Image src={src} alt="" className={styles.image} referrerPolicy="no-referrer" />}
      <BaseAvatar.Fallback className={styles.fallback} aria-hidden="true">
        {getInitials(name)}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
