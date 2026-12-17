import React from "react";
import styles from "./PageToolbar.module.css";

interface PageToolbarProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}

export const PageToolbar: React.FC<PageToolbarProps> = ({
  title,
  description,
  meta,
  actions,
}) => (
  <header className={styles.toolbar}>
    <div className={styles.leading}>
      <h1 className={styles.title}>{title}</h1>
      {description && <p className={styles.description}>{description}</p>}
    </div>
    <div className={styles.trailing}>
      {meta && <span className={styles.meta}>{meta}</span>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  </header>
);