import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { NavLink } from "react-router";
import { SIDEBAR_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { useSidebar } from "./Sidebar.hook";
import type { SidebarProps } from "./Sidebar.types";
import styles from "./Sidebar.module.scss";

export function Sidebar(props: SidebarProps) {
  const s = useSidebar(props);
  const CollapseIcon = s.isCollapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <>
      <aside
        id="app-sidebar"
        className={cx(styles.root, s.isCollapsed && styles.collapsed, s.isMobileOpen && styles.mobileOpen)}
        aria-label={SIDEBAR_TEXT.navLabel}
      >
        <button
          type="button"
          className={styles.collapseButton}
          onClick={s.toggleCollapse}
          aria-label={s.isCollapsed ? SIDEBAR_TEXT.expandAria : SIDEBAR_TEXT.collapseAria}
          aria-expanded={!s.isCollapsed}
          title={s.isCollapsed ? SIDEBAR_TEXT.expand : SIDEBAR_TEXT.collapse}
        >
          <CollapseIcon size={18} />
        </button>

        <nav className={styles.nav}>
          <ul className={styles.list}>
            {s.items.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === s.activeItemId;
              return (
                <li key={item.id}>
                  <NavLink
                    to={item.path}
                    className={cx(styles.link, isActive && styles.active)}
                    aria-current={isActive ? "page" : undefined}
                    // Collapsed rail shows icons only; keep the name available as a tooltip.
                    title={s.isCollapsed ? item.label : undefined}
                  >
                    <Icon className={styles.icon} size={20} aria-hidden />
                    <span className={styles.label}>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {s.isMobileOpen && <div className={styles.backdrop} onClick={s.closeMobile} aria-hidden />}
    </>
  );
}
