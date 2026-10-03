import type { ReactNode } from "react";
import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import styles from "../RcsTemplateEditor.module.scss";

/** Under a field: character limit on the left, small tool buttons (Add variable | Emoji) on the right. */
export function FieldToolbar({ count, max, children }: { count: number; max?: number; children?: ReactNode }) {
  return (
    <div className={styles.fieldToolbar}>
      {max !== undefined && <span className={cx(styles.charCount, count >= max && styles.charCountFull)}>{T.charsUsed(count, max)}</span>}
      {children && <span className={styles.fieldTools}>{children}</span>}
    </div>
  );
}
