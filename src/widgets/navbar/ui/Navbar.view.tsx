import { NavLink } from "react-router";
import { cx } from "@/shared/lib";
import { useNavbar } from "./Navbar.hook";
import type { NavbarProps } from "./Navbar.types";
import styles from "./Navbar.module.scss";

/** Tabs for the active sidebar item. Renders nothing when it has none. */
export function Navbar(props: NavbarProps) {
  const n = useNavbar(props);
  if (n.tabs.length === 0) return null;

  return (
    <nav className={styles.root} aria-label={n.label}>
      {n.tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === n.activeTabId;
        return (
          <NavLink
            key={tab.id}
            to={tab.path}
            className={cx(styles.tab, isActive && styles.active)}
            aria-current={isActive ? "page" : undefined}
          >
            {Icon && <Icon size={16} aria-hidden />}
            {tab.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
