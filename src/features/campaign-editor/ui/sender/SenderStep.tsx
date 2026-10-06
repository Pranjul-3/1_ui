import type { ReactNode } from "react";
import { Check } from "lucide-react";
import styles from "./Sender.module.scss";

interface SenderStepProps {
  /** 1-based position in the track. */
  index: number;
  done: boolean;
  /** Waiting for the previous step (dimmed). */
  waiting: boolean;
  /** Last step: no connector line under it. */
  last?: boolean;
  children: ReactNode;
}

/** One step of the sender track: a marker (number → ✓) on a thin line, the field beside it. */
export function SenderStep({
  index,
  done,
  waiting,
  last,
  children,
}: SenderStepProps) {
  return (
    <div
      className={styles.step}
      data-done={done || undefined}
      data-waiting={waiting || undefined}
      data-last={last || undefined}
    >
      <span className={styles.rail} aria-hidden>
        <span className={styles.marker}>
          {done ? <Check size={12} strokeWidth={3} /> : index}
        </span>
        {!last && <span className={styles.line} />}
      </span>
      <div className={styles.field}>{children}</div>
    </div>
  );
}
