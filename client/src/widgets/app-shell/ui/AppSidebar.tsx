import { NavLink } from "react-router-dom";
import { APP_NAV_ITEMS } from "../model/navItems";
import { useSidebar } from "../context/SidebarContext";
import styles from "./AppSidebar.module.css";

export function AppSidebar() {
  const { open, close } = useSidebar();

  return (
  <>
      <button
        type="button"
        className={`${styles.backdrop} ${open ? styles.backdropVisible : ""}`}
        aria-label="Закрыть меню"
        onClick={close}
      />
      <aside
        className={`${styles.sidebar} ${open ? styles.sidebarOpen : styles.sidebarCollapsed}`}
        aria-hidden={!open}
      >
        <div className={styles.sidebarHeader}>
          <span className={styles.sidebarTitle}>Разделы</span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={close}
            aria-label="Свернуть меню"
          >
            <i className="fi fi-rr-cross-small" aria-hidden />
          </button>
        </div>
        <nav className={styles.nav} aria-label="Навигация">
          <ul className={styles.navList}>
            {APP_NAV_ITEMS.map(({ to, label, icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
                  }
                  onClick={() => {
                    if (window.innerWidth < 1024) close();
                  }}
                >
                  <i className={icon} aria-hidden />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}