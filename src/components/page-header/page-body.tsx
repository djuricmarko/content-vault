import type { ReactNode } from "react";
import styles from "./page-body.module.css";

interface Props {
  title?: string;
  /** Short fact about the page, such as its entry count. */
  meta?: string;
  actions?: ReactNode;
  children: ReactNode;
}

/** Main content column for list pages, with an optional title row. */
export function PageBody({ title, meta, actions, children }: Props) {
  return (
    <main id="content" className={styles.body}>
      {title && (
        <div className={styles.intro}>
          <div className={styles.heading}>
            <h1 className={styles.title}>{title}</h1>
            {meta && <p className={styles.meta}>{meta}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </main>
  );
}
