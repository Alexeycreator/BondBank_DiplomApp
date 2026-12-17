import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./FilterPopover.module.css";

interface FilterPopoverProps {
  label: string;
  summary: string;
  summaryMuted?: boolean;
  alignEnd?: boolean;
  children: React.ReactNode;
  disabled?: boolean;
}

export const FilterPopover: React.FC<FilterPopoverProps> = ({
  label,
  summary,
  summaryMuted,
  alignEnd,
  children,
  disabled,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <div className={styles.anchor} ref={rootRef}>
      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.triggerActive : ""}`}
        aria-expanded={open}
        aria-controls={panelId}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={summaryMuted ? styles.triggerMuted : undefined}>
          {summary}
        </span>
        <span className={styles.chevron} aria-hidden>
          ▾
        </span>
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          className={`${styles.popover} ${alignEnd ? styles.popoverAlignEnd : ""}`}
        >
          <span className={styles.panelLabel}>{label}</span>
          {children}
        </div>
      )}
    </div>
  );
};