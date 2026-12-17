import { Link, NavLink } from "react-router-dom";
import { CurrencySelector } from "../../../shared/ui/currency-selector/CurrencySelector";
import { ThemeToggle } from "./ThemeToggle";
import { UserAccountMenu } from "./UserAccountMenu";
import styles from "./Header.module.css";

const NAV_ITEMS = [
  { to: "/bonds", label: "Облигации" },
  { to: "/forecast", label: "Прогнозы" },
  { to: "/portfolios", label: "Портфели" },
  { to: "/news", label: "Новости" },
  { to: "/about", label: "О нас" },
] as const;

const Header = () => {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Link to="/" className={styles.logoLink}>
            <span className={styles.logoIcon} aria-hidden="true">
              🏦
            </span>
            <span className={styles.logoText}>
              Bond<span className={styles.logoAccent}>Bank</span>
            </span>
          </Link>
        </div>

        <nav className={styles.nav} aria-label="Основное меню">
          <ul className={styles.navList}>
            {NAV_ITEMS.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <CurrencySelector />
          <ThemeToggle />
          <UserAccountMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;