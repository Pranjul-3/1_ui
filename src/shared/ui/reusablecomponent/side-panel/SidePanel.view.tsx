import { X } from "lucide-react";
import { SIDE_PANEL_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Button } from "../button";
import { TruncatedText } from "../truncated-text";
import type { SidePanelProps, SidePanelSectionProps } from "./SidePanel.types";
import styles from "./SidePanel.module.scss";

/**
 * Details beside a list (master–detail): a coloured top edge, a header (icon, title, badge, close), an
 * optional row of actions, and a scrolling body. On phones it slides over the page from the right.
 * Put it next to the list (e.g. in ListBoard's `aside`).
 */
export function SidePanel({
  ariaLabel,
  title,
  badge,
  icon,
  tone,
  onClose,
  closeLabel = SIDE_PANEL_TEXT.close,
  actions,
  actionsLabel,
  children,
  className,
}: SidePanelProps) {
  return (
    <aside
      className={cx(styles.panel, className)}
      aria-label={ariaLabel}
      data-tone={tone}
    >
      <header className={styles.panelHead}>
        {icon}
        <div className={styles.panelTitle}>
          <strong>
            <TruncatedText text={title} />
          </strong>
          {badge}
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<X size={16} />}
          aria-label={closeLabel}
          onClick={onClose}
        />
      </header>
      {actions && (
        <section className={styles.panelActions} aria-label={actionsLabel}>
          {actions}
        </section>
      )}
      <div className={styles.panelBody}>{children}</div>
    </aside>
  );
}

/** A block of the panel body, with an optional small heading. */
export function SidePanelSection({ title, children }: SidePanelSectionProps) {
  return (
    <section className={styles.section}>
      {title && <h3 className={styles.sectionTitle}>{title}</h3>}
      {children}
    </section>
  );
}
