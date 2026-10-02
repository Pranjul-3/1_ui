import { Bell, Coins, Menu } from "lucide-react";
import { APP_BAR_TEXT, APP_NAME, MOCK_CREDITS, MOCK_HAS_UNREAD_NOTIFICATIONS, MOCK_USER } from "@/shared/config/constants";
import { useAppBar } from "./AppBar.hook";
import type { AppBarProps } from "./AppBar.types";
import { UserMenu } from "./UserMenu";
import styles from "./AppBar.module.scss";

export function AppBar({
  user = MOCK_USER,
  credits = MOCK_CREDITS,
  hasUnreadNotifications = MOCK_HAS_UNREAD_NOTIFICATIONS,
}: AppBarProps) {
  const a = useAppBar();

  return (
    <header className={styles.root}>
      <div className={styles.start}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={a.toggleMobileSidebar}
          aria-label={APP_BAR_TEXT.toggleNavigation}
          aria-controls="app-sidebar"
          aria-expanded={a.isMobileSidebarOpen}
        >
          <Menu size={22} />
        </button>
        <div className={styles.logo}>{APP_NAME}</div>
      </div>

      <div className={styles.end}>
        <div className={styles.credits} title={APP_BAR_TEXT.credits} aria-label={APP_BAR_TEXT.creditsAria(credits)}>
          <Coins size={14} aria-hidden />
          <span>{credits}</span>
        </div>
        <button type="button" className={styles.iconButton} aria-label={APP_BAR_TEXT.notifications}>
          <Bell size={22} />
          {hasUnreadNotifications && <span className={styles.dot} aria-hidden />}
        </button>
        <UserMenu user={user} />
      </div>
    </header>
  );
}
