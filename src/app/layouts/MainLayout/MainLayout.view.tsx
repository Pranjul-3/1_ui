import { Navigate, Outlet } from "react-router";
import { CloudAlert, LoaderCircle, RotateCw, Unplug } from "lucide-react";
import { AppBar } from "@/widgets/app-bar";
import { RouteBreadcrumbs } from "@/widgets/breadcrumbs";
import { Navbar } from "@/widgets/navbar";
import { Sidebar } from "@/widgets/sidebar";
import { CHANNEL_ACCESS_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Button } from "@/shared/ui/reusablecomponent";
import { useMainLayout, type ContentState } from "./MainLayout.hook";
import styles from "./MainLayout.module.scss";

/** App shell: app bar on top, sidebar on the left; breadcrumbs, navbar tabs and page content on the right. */
export function MainLayout() {
  const l = useMainLayout();

  return (
    <div className={styles.root}>
      <AppBar />
      <div className={styles.body}>
        <Sidebar items={l.items} />
        <main className={styles.main}>
          <RouteBreadcrumbs className={styles.breadcrumbs} />
          {l.hasNavbar && <Navbar tabs={l.tabs} />}
          <section
            className={cx(
              styles.content,
              l.hasNavbar && styles.contentWithNavbar,
            )}
          >
            {l.redirectTo ? (
              <Navigate to={l.redirectTo} replace />
            ) : l.content === "ready" ? (
              <Outlet />
            ) : (
              <ChannelState state={l.content} onRetry={l.retry} />
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

/** While the TUC's channels load, if they fail, or if none is active. */
function ChannelState({
  state,
  onRetry,
}: {
  state: Exclude<ContentState, "ready">;
  onRetry: () => void;
}) {
  if (state === "loading")
    return (
      <div className={styles.state} role="status">
        <LoaderCircle size={28} className={styles.spin} aria-hidden />
        <p className={styles.stateText}>{T.loading}</p>
      </div>
    );
  const failed = state === "error";
  return (
    <div className={styles.state} role="alert">
      <span className={styles.stateIcon} aria-hidden>
        {failed ? (
          <CloudAlert size={30} strokeWidth={1.6} />
        ) : (
          <Unplug size={30} strokeWidth={1.6} />
        )}
      </span>
      <h1 className={styles.stateTitle}>
        {failed ? T.loadFailedTitle : T.noneTitle}
      </h1>
      <p className={styles.stateText}>{failed ? T.loadFailed : T.none}</p>
      {failed && (
        <Button icon={<RotateCw size={16} />} onClick={onRetry}>
          {T.retry}
        </Button>
      )}
    </div>
  );
}
