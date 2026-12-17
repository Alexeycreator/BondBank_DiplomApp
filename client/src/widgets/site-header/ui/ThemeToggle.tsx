import { useTheme } from "../../../shared/theme/ThemeContext";
import styles from "./Header.module.css";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className={styles.toolbarBtn}
      onClick={toggleTheme}
      aria-label={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
      aria-pressed={isDark}
      title={isDark ? "Светлая тема" : "Тёмная тема"}
    >
      <span className={styles.toolbarIcon} aria-hidden="true">
        <i className={isDark ? "fi fi-rr-brightness" : "fi fi-rr-moon"} />
      </span>
      <span className={styles.toolbarLabel}>
        {isDark ? "Светлая" : "Тёмная"}
      </span>
    </button>
  );
}