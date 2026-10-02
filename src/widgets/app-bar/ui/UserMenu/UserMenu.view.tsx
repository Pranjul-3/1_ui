import { ChevronDown, LogOut, Settings } from "lucide-react";
import { USER_MENU_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { useUserMenu } from "./UserMenu.hook";
import type { UserMenuProps } from "./UserMenu.types";
import styles from "./UserMenu.module.scss";

export function UserMenu(props: UserMenuProps) {
  const { user } = props;
  const m = useUserMenu(props);

  return (
    <div ref={m.rootRef} className={styles.root}>
      <button type="button" className={styles.trigger} onClick={m.toggle} aria-haspopup="menu" aria-expanded={m.isOpen}>
        <span className={styles.avatar} aria-hidden>
          {m.initial}
        </span>
        <span className={styles.name}>{m.firstName}</span>
        <ChevronDown size={16} className={cx(styles.chevron, m.isOpen && styles.chevronOpen)} aria-hidden />
      </button>

      {m.isOpen && (
        <div className={styles.dropdown} role="menu">
          <div className={styles.header}>
            <span className={cx(styles.avatar, styles.avatarLarge)} aria-hidden>
              {m.initial}
            </span>
            <div>
              <p className={styles.fullName}>{user.name}</p>
              <p className={styles.meta}>
                {USER_MENU_TEXT.accountId(user.role, user.accountId)}
              </p>
            </div>
          </div>
          <button type="button" role="menuitem" className={styles.item} onClick={m.handleSettings}>
            <Settings size={16} aria-hidden />
            {USER_MENU_TEXT.settings}
          </button>
          <button type="button" role="menuitem" className={styles.item} onClick={m.handleLogout}>
            <LogOut size={16} aria-hidden />
            {USER_MENU_TEXT.logout}
          </button>
        </div>
      )}
    </div>
  );
}
