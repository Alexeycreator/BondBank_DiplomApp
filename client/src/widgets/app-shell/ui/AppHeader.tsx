import { Link } from "react-router-dom";
import { CurrencySelector } from "../../../shared/ui/currency-selector/CurrencySelector";
import { ThemeToggle } from "../../site-header/ui/ThemeToggle";
import { useSidebar } from "../context/SidebarContext";
import { useScrollHeader } from "../hooks/useScrollHeader";
import { AccountAvatarPopover } from "./AccountAvatarPopover";
import styles from "./AppHeader.module.css";

export function AppHeader() {
  const { open, toggle } = useSidebar();
  const headerVisible = useScrollHeader();

  return (
    <header
      className={`${styles.header} ${headerVisible ? styles.headerVisible : styles.headerHidden}`}
    >
      <div className={styles.inner}>
        <div className={styles.left}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={toggle}
            aria-expanded={open}
            aria-label={open ? "Скрыть боковое меню" : "Открыть боковое меню"}
          >
            <i
              className={
                open ? "fi fi-rr-angle-double-left" : "fi fi-rr-menu-burger"
              }
              aria-hidden
            />
          </button>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden>
              🏦
            </span>
            <span className={styles.brandText}>BondBank</span>
          </Link>
        </div>

        <div className={styles.actions}>
          <CurrencySelector />
          <ThemeToggle />
          <AccountAvatarPopover />
        </div>
      </div>
    </header>
  );
}