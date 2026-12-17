import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../shared/auth/AuthContext";
import keycloak from "../../../keycloak";
import {
  getUserFioWithInitials,
  getUserInitials,
  getUserRoleLabel,
} from "../../site-header/model/userDisplay";
import styles from "./AccountAvatarPopover.module.css";

function openKeycloakAccount() {
  const url =
    typeof keycloak.createAccountUrl === "function"
      ? keycloak.createAccountUrl()
      : `${keycloak.authServerUrl}/realms/${keycloak.realm}/account`;
  window.location.href = url;
}

export function AccountAvatarPopover() {
  const navigate = useNavigate();
  const { isAuthenticated, user, isAdmin, login, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const initials = isAuthenticated ? getUserInitials(user) : "…";
  const fioLine = isAuthenticated ? getUserFioWithInitials(user) : "";
  const roleLine = isAuthenticated ? getUserRoleLabel(isAdmin) : "";

  const handleLogout = () => {
    close();
    logout();
    navigate("/");
  };

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={`${styles.avatarBtn} ${open ? styles.avatarBtnOpen : ""} ${
          !isAuthenticated ? styles.avatarBtnGuest : ""
        }`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Меню аккаунта"
        onClick={() => setOpen((v) => !v)}
      >
        {isAuthenticated ? (
          <span className={styles.avatar}>{initials}</span>
        ) : (
          <i className={`fi fi-rr-user ${styles.avatarGuestIcon}`} aria-hidden />
        )}
      </button>

      {open ? (
        <div id={panelId} role="menu" className={styles.panel}>
          {isAuthenticated ? (
            <>
              <div className={styles.panelHead}>
                <span className={styles.avatarLarge}>{initials}</span>
                <div className={styles.panelHeadText}>
                  <div className={styles.name}>{fioLine}</div>
                  <div className={styles.role}>{roleLine}</div>
                </div>
              </div>
              <div className={styles.divider} />
            </>
          ) : null}

          {isAuthenticated ? (
            <>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => {
                  close();
                  openKeycloakAccount();
                }}
              >
                <i className="fi fi-rr-user" aria-hidden />
                Мой профиль
              </button>
              {isAdmin ? (
                <Link
                  to="/admin"
                  role="menuitem"
                  className={styles.menuItem}
                  onClick={close}
                >
                  <i className="fi fi-rr-settings" aria-hidden />
                  Админ-панель
                </Link>
              ) : null}
              <button
                type="button"
                role="menuitem"
                className={`${styles.menuItem} ${styles.menuItemDanger}`}
                onClick={handleLogout}
              >
                <i className="fi fi-rr-sign-out-alt" aria-hidden />
                Выйти
              </button>
            </>
          ) : (
            <div className={styles.guestActions}>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItemCompact}
                onClick={() => {
                  close();
                  login();
                }}
              >
                <i className="fi fi-rr-sign-in-alt" aria-hidden />
                Войти
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}