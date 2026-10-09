import { cx } from "@/shared/lib";
import { TruncatedText } from "../truncated-text";
import type { DetailsListProps } from "./DetailsList.types";
import styles from "./DetailsList.module.scss";

/** Facts as label / value lines (long values cut with a tooltip); an alert line is shown in red. */
export function DetailsList({ items, className }: DetailsListProps) {
  return (
    <dl className={cx(styles.list, className)}>
      {items.map((item) => (
        <div
          key={item.label}
          className={styles.line}
          data-alert={item.alert || undefined}
        >
          <dt>{item.label}</dt>
          <dd>
            <TruncatedText text={item.value} max={item.max} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
