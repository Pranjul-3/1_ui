import { useRef, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { CHANGES_NOTICE_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Popover } from "../popover";
import { TruncatedText } from "../truncated-text";
import { CHANGES_NOTICE_WIDTH } from "./ChangesNotice.config";
import type { ChangesNoticeProps } from "./ChangesNotice.types";
import styles from "./ChangesNotice.module.scss";

/**
 * "2 status changes · View ›": a small pill, shown only while there are changes. View opens a list
 * (title + detail + Go) so the user can jump to each changed item wherever it is now.
 */
export function ChangesNotice({
  items,
  label,
  listLabel,
  onGo,
  viewLabel = T.view,
  goLabel = T.go,
  goAriaLabel = T.goLabel,
  className,
}: ChangesNoticeProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;

  return (
    <>
      <button
        ref={anchor}
        type="button"
        className={cx(styles.pill, className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}. ${viewLabel}`}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
        <span className={styles.action}>
          {viewLabel}
          <ChevronRight size={12} aria-hidden />
        </span>
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={anchor}
        ariaLabel={listLabel}
        width={CHANGES_NOTICE_WIDTH}
      >
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.item}>
              <span className={styles.text}>
                <TruncatedText text={item.title} className={styles.title} />
                <span className={styles.detail}>{item.detail}</span>
              </span>
              <button
                type="button"
                className={styles.go}
                aria-label={goAriaLabel(item.title)}
                onClick={() => {
                  setOpen(false);
                  onGo(item.id);
                }}
              >
                {goLabel}
                <ArrowRight size={13} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </Popover>
    </>
  );
}
