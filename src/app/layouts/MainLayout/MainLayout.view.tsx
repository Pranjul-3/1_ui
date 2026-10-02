import { Outlet } from "react-router";
import { AppBar } from "@/widgets/app-bar";
import { RouteBreadcrumbs } from "@/widgets/breadcrumbs";
import { Navbar } from "@/widgets/navbar";
import { Sidebar } from "@/widgets/sidebar";
import { cx } from "@/shared/lib";
import { useMainLayout } from "./MainLayout.hook";
import styles from "./MainLayout.module.scss";

/** App shell: app bar on top, sidebar on the left; breadcrumbs, navbar tabs and page content on the right. */
export function MainLayout() {
  const { hasNavbar } = useMainLayout();

  return (
    <div className={styles.root}>
      <AppBar />
      <div className={styles.body}>
        <Sidebar />
        <main className={styles.main}>
          <RouteBreadcrumbs className={styles.breadcrumbs} />
          <Navbar />
          <section className={cx(styles.content, hasNavbar && styles.contentWithNavbar)}>
            <Outlet />
          </section>
        </main>
      </div>
    </div>
  );
}
