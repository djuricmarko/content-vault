import type { ReactNode } from "react";
import styles from "./page-body.module.css";

interface Props {
  title?: string;
  description?: string;
  children: ReactNode;
}

/** Main content column for list pages, with an optional page title block. */
export function PageBody({ title, description, children }: Props) {
  return (
    <main id="content" className={styles.body}>
      {title && (
        <div className={styles.intro}>
          <h1 className={styles.title}>{title}</h1>
          {description && <p className={styles.description}>{description}</p>}
        </div>
      )}
      {children}
    </main>
  );
}
