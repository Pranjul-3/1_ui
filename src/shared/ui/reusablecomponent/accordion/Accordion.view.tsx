import { useEffect, useState, type KeyboardEvent } from "react";
import { ChevronDown, Lock } from "lucide-react";
import { cx } from "@/shared/lib";
import { Tooltip } from "../tooltip";
import type { AccordionProps } from "./Accordion.types";
import styles from "./Accordion.module.scss";

/** Collapsible card: a header bar (title, ⓘ, count, chevron / lock) with the content opening below it. */
export function Accordion(props: AccordionProps) {
  const {
    title,
    info,
    aside,
    count = 0,
    locked = false,
    lockedReason,
    defaultOpen = false,
    invalid,
    children,
    footer,
    toggleLabel,
    className,
  } = props;
  const [ownOpen, setOwnOpen] = useState(defaultOpen && !locked);
  const controlled = props.open !== undefined;
  // A locked accordion is always closed.
  const open = !locked && (controlled ? !!props.open : ownOpen);
  // Locking closes it; unlocking leaves it closed (the user opens it).
  useEffect(() => {
    if (locked) setOwnOpen(false);
  }, [locked]);

  const toggle = () => {
    if (locked) return;
    if (controlled) props.onOpenChange?.(!open);
    else setOwnOpen((o) => !o);
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggle();
  };
  const label = toggleLabel ?? (typeof title === "string" ? title : undefined);

  // A div (not a button) so the ⓘ button can sit inside it.
  const header = (
    <div
      role="button"
      tabIndex={locked ? -1 : 0}
      className={styles.head}
      onClick={toggle}
      onKeyDown={onKey}
      aria-expanded={open}
      aria-disabled={locked || undefined}
      aria-label={label}
      data-open={open || undefined}
    >
      <span className={styles.title}>{title}</span>
      {info && (
        // Clicking the ⓘ shows it without toggling the section.
        <span
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <Tooltip isInfotip ariaLabel={label} content={info} />
        </span>
      )}
      <span className={styles.spacer} />
      {aside}
      {count > 0 && <span className={styles.count}>{count}</span>}
      {locked ? (
        <Lock size={16} className={styles.lock} aria-hidden />
      ) : (
        <ChevronDown
          size={18}
          className={styles.chevron}
          data-open={open || undefined}
          aria-hidden
        />
      )}
    </div>
  );

  return (
    <section
      className={cx(styles.root, className)}
      data-invalid={invalid || undefined}
      data-locked={locked || undefined}
    >
      {locked && lockedReason ? (
        <Tooltip content={lockedReason}>{header}</Tooltip>
      ) : (
        header
      )}
      {open && !locked && <div className={styles.body}>{children}</div>}
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  );
}
