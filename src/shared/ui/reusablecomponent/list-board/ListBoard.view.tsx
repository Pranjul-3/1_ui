import { cx } from "@/shared/lib";
import type { ListBoardProps } from "./ListBoard.types";
import styles from "./ListBoard.module.scss";

/**
 * A list in one card: a header bar across the full width; under it the rows (only they scroll) with a
 * footer that stays under them, and an optional side panel beside them. Grows with its rows but never
 * past the page — then the rows scroll inside it.
 */
export function ListBoard({
  head,
  children,
  footer,
  overlay,
  aside,
  className,
}: ListBoardProps) {
  return (
    <div className={cx(styles.board, className)}>
      {head && <div className={styles.boardHead}>{head}</div>}
      <div className={styles.boardBody} data-panel={aside ? true : undefined}>
        <div className={styles.lines}>
          <div className={styles.scroll}>{children}</div>
          {overlay}
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
        {aside}
      </div>
    </div>
  );
}
