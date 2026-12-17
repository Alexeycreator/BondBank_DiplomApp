import type { Theme } from "./types";

const THEME_COLOR: Record<Theme, string> = {
  dark: "#12161c",
  light: "#f7f5f0",
};

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.setAttribute("data-bs-theme", theme);
  root.style.colorScheme = theme;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLOR[theme]);
}