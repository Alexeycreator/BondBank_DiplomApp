import React, { useEffect, useState, startTransition } from "react";
import { useLocation, Link } from "react-router-dom";
import { Breadcrumb, Dropdown } from "react-bootstrap";
import styles from "./Breadcrumbs.module.css";

const PATH_LABELS: Record<string, string> = {
  "": "Главная",
  bonds: "Облигации",
  portfolios: "Портфели",
  forecast: "Прогнозы",
  news: "Новости",
  about: "О нас",
  profile: "Профиль",
  admin: "Админ-панель",
  auth: "Авторизация",
};

interface PathItem {
  path: string;
  label: string;
}

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const [historyStack, setHistoryStack] = useState<PathItem[]>([]);

  useEffect(() => {
    if (location.pathname === "/") {
      setHistoryStack([]);
      sessionStorage.removeItem("breadcrumbs_history");
      return;
    }

    const currentSegment = location.pathname.split("/").filter((x) => x)[0];
    const currentLabel = PATH_LABELS[currentSegment] || currentSegment;
    const currentPath = location.pathname;

    // ✅ Используем startTransition, чтобы не блокировать UI при обновлении хлебных крошек
    startTransition(() => {
      setHistoryStack((prev) => {
        let newStack = [...prev];
        if (newStack.length === 0) {
          newStack.push({ path: "/", label: "Главная" });
        }

        const existsIndex = newStack.findIndex(
          (item) => item.path === currentPath,
        );

        if (existsIndex !== -1) {
          newStack = newStack.slice(0, existsIndex + 1);
        } else {
          newStack.push({ path: currentPath, label: currentLabel });
        }

        sessionStorage.setItem("breadcrumbs_history", JSON.stringify(newStack));
        return newStack;
      });
    });
  }, [location.pathname]);

  useEffect(() => {
    const saved = sessionStorage.getItem("breadcrumbs_history");
    if (saved) {
      setHistoryStack(JSON.parse(saved));
    }
  }, []);

  if (location.pathname === "/" || historyStack.length === 0) return null;

  const items = historyStack;
  const shouldCollapse = items.length > 4;
  let visibleItems = items;
  let hiddenItems: PathItem[] = [];

  if (shouldCollapse) {
    visibleItems = [items[0], ...items.slice(-2)];
    hiddenItems = items.slice(1, -2);
  }

  return (
    <Breadcrumb className={styles.breadcrumbContainer}>
      {visibleItems.map((item, index) => {
        const isLast = index === visibleItems.length - 1;

        if (shouldCollapse && index === 0) {
          return (
            <React.Fragment key={item.path}>
              <Breadcrumb.Item linkAs={Link} linkProps={{ to: item.path }}>
                {item.label}
              </Breadcrumb.Item>

              <Breadcrumb.Item active className={styles.ellipsisItem}>
                <Dropdown align="end">
                  <Dropdown.Toggle
                    variant="link"
                    id="dropdown-breadcrumb"
                    className={styles.dropdownToggle}
                  >
                    ...
                  </Dropdown.Toggle>
                  <Dropdown.Menu className={styles.dropdownMenu}>
                    {hiddenItems.map((hidden) => (
                      <Dropdown.Item
                        key={hidden.path}
                        as={Link}
                        to={hidden.path}
                      >
                        {hidden.label}
                      </Dropdown.Item>
                    ))}
                  </Dropdown.Menu>
                </Dropdown>
              </Breadcrumb.Item>
            </React.Fragment>
          );
        }

        return isLast ? (
          <Breadcrumb.Item active key={item.path}>
            {item.label}
          </Breadcrumb.Item>
        ) : (
          <Breadcrumb.Item
            linkAs={Link}
            linkProps={{ to: item.path }}
            key={item.path}
          >
            {item.label}
          </Breadcrumb.Item>
        );
      })}
    </Breadcrumb>
  );
};
