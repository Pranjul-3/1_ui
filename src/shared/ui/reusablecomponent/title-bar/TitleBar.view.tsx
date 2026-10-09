import { cx } from "@/shared/lib";
import type { TitleBarProps } from "./TitleBar.types";
import styles from "./TitleBar.module.scss";

/** Section header: [leading] title + subtitle ............ [actions] */
export function TitleBar({
  title,
  subtitle,
  leading,
  actions,
  headingLevel = 2,
  className,
}: TitleBarProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <header className={cx(styles.root, className)}>
      <div className={styles.main}>
        {leading && <span className={styles.leading}>{leading}</span>}
        <div className={styles.text}>
          <Heading className={styles.title}>{title}</Heading>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
