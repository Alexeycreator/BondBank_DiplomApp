import { Link, useNavigate } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import { useAuth } from "../../../shared/auth/AuthContext";
import { useTheme } from "../../../shared/theme/ThemeContext";
import { getUserDisplayName, getUserInitials } from "../model/userDisplay";
import styles from "./Header.module.css";

export function UserAccountMenu() {
  const navigate = useNavigate();
  const { isAuthenticated, user, isAdmin, logout, login, register } =
    useAuth();
  const { theme } = useTheme();

  if (!isAuthenticated) {
    return (
      <div className={styles.authCluster}>
        <button type="button" className={styles.loginGhost} onClick={login}>
          Войти
        </button>
        <button type="button" className={styles.loginPrimary} onClick={register}>
          Регистрация
        </button>
      </div>
    );
  }

  const displayName = getUserDisplayName(user);
  const initials = getUserInitials(user);
  const email = user?.email ?? "";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <Dropdown align="end" className={styles.userMenu}>
      <Dropdown.Toggle
        variant="link"
        id="header-user-menu"
        className={styles.userMenuToggle}
        data-bs-theme={theme}
      >
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
        <span className={styles.userMenuText}>
          <span className={styles.userMenuName}>{displayName}</span>
          {email ? (
            <span className={styles.userMenuEmail}>{email}</span>
          ) : null}
        </span>
        <i className={`fi fi-rr-angle-small-down ${styles.userMenuChevron}`} />
      </Dropdown.Toggle>

      <Dropdown.Menu className={styles.userDropdownMenu} data-bs-theme={theme}>
        <Dropdown.Header className={styles.userDropdownHeader}>
          <span className={styles.avatarLarge}>{initials}</span>
          <span>
            <span className={styles.userDropdownName}>{displayName}</span>
            {email ? (
              <span className={styles.userDropdownEmail}>{email}</span>
            ) : null}
          </span>
        </Dropdown.Header>
        <Dropdown.Divider />
        <Dropdown.Item as={Link} to="/profile" className={styles.userDropdownItem}>
          <i className="fi fi-rr-id-badge" /> Личный кабинет
        </Dropdown.Item>
        {isAdmin ? (
          <Dropdown.Item as={Link} to="/admin" className={styles.userDropdownItem}>
            <i className="fi fi-rr-settings" /> Админ-панель
          </Dropdown.Item>
        ) : null}
        <Dropdown.Divider />
        <Dropdown.Item
          onClick={handleLogout}
          className={`${styles.userDropdownItem} ${styles.userDropdownLogout}`}
        >
          <i className="fi fi-rr-sign-out-alt" /> Выйти
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}