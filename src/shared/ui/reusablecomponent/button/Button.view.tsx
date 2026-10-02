import { Loader2 } from "lucide-react";
import { useButton } from "./Button.hook";
import type { ButtonProps } from "./Button.types";
import styles from "./Button.module.scss";

export function Button(props: ButtonProps) {
  const b = useButton(props);

  const button = (
    <button {...b.buttonProps}>
      {b.loading ? <Loader2 className={styles.spinner} size={16} aria-hidden /> : b.icon}
      {b.hasLabel && <span className={styles.label}>{b.children}</span>}
      {b.iconRight}
    </button>
  );

  return b.disabledTooltip ? (
    <span className={styles.disabledWrapper} title={b.disabledTooltip}>
      {button}
    </span>
  ) : (
    button
  );
}
