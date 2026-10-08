import { CloudAlert, House, RotateCw } from "lucide-react";
import { ERROR_PAGE_TEXT as T } from "@/shared/config/constants";
import { DEFAULT_ROUTE } from "@/shared/config/navigation";
import { cx } from "@/shared/lib";
import { Button } from "@/shared/ui/reusablecomponent";
import styles from "./ErrorPage.module.scss";

/**
 * The friendly "something broke" page. `fullScreen` when the whole app is down (outside the layout);
 * otherwise it fills the page area and the app bar / sidebar / navbar stay usable.
 * "Try again" reloads the page; "Go to home" does a full load of the start page (fresh state).
 */
export function ErrorPage({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div
      className={cx(styles.root, fullScreen && styles.fullScreen)}
      role="alert"
    >
      <span className={styles.icon} aria-hidden>
        <CloudAlert size={34} strokeWidth={1.6} />
      </span>
      <h1 className={styles.title}>{T.title}</h1>
      <p className={styles.message}>{T.message}</p>
      <div className={styles.actions}>
        <Button
          icon={<RotateCw size={16} />}
          onClick={() => window.location.reload()}
        >
          {T.reload}
        </Button>
        <Button
          variant="outline"
          icon={<House size={16} />}
          onClick={() => window.location.assign(DEFAULT_ROUTE)}
        >
          {T.home}
        </Button>
      </div>
    </div>
  );
}
