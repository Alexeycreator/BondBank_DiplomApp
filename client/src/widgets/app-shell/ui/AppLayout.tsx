import { ReactNode } from "react";
import Footer from "../../site-footer/ui/Footer";
import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import styles from "./AppLayout.module.css";

function AppLayoutFrame({ children }: { children: ReactNode }) {
  const { open } = useSidebar();

  return (
    <div
      className={`${styles.shell} ${open ? styles.shellSidebarOpen : ""}`}
    >
      <AppSidebar />
      <div className={styles.column}>
        <AppHeader />
        <div className={styles.content}>{children}</div>
        <Footer />
      </div>
    </div>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <AppLayoutFrame>{children}</AppLayoutFrame>
    </SidebarProvider>
  );
}