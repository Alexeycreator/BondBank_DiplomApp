import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

interface SidebarContextValue {
  open: boolean;
  toggle: () => void;
  close: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

const STORAGE_KEY = "bondbank-sidebar-open";

const readInitial = (): boolean => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "false") return false;
    if (saved === "true") return true;
  } catch {
    /* ignore */
  }
  return window.innerWidth >= 1024;
};

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(readInitial);

  const persist = useCallback((next: boolean) => {
    setOpen(next);
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(
    () => ({
      open,
      toggle: () => persist(!open),
      close: () => persist(false),
    }),
    [open, persist],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar requires SidebarProvider");
  return ctx;
}