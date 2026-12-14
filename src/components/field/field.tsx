import type { ReactNode } from "react";
import styles from "./field.module.css";

interface Props {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  hideLabel?: boolean;
  children: ReactNode;
}

/** Label + control + hint/error. Pass the same `id` to the control and wire `aria-describedby` via `describedBy(id)`. */
export function Field({ id, label, hint, error, hideLabel = false, children }: Props) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : styles.label}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-message`} className={styles.error} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-message`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function describedBy(id: string, hasMessage: boolean): string | undefined {
  return hasMessage ? `${id}-message` : undefined;
}
