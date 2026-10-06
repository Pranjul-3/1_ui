import type { ReactNode } from "react";
import { Checkbox, Tooltip } from "@/shared/ui/reusablecomponent";
import styles from "../CampaignEditor.module.scss";

interface OptionRowProps {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  hint: string;
  /** ⓘ right after the title. */
  info?: string;
  /** Set = the checkbox is off and this explains why (tooltip). */
  disabledReason?: string;
  /** Small control on the right of the row (e.g. the country dropdown). */
  children?: ReactNode;
  /** Opens under the row while it is ticked (the option's own fields). */
  details?: ReactNode;
}

/** One option of an options panel: checkbox + title (+ ⓘ), a hint, an optional control and details. */
export function OptionRow({
  name,
  checked,
  onChange,
  title,
  hint,
  info,
  disabledReason,
  children,
  details,
}: OptionRowProps) {
  const box = (
    <Checkbox
      checked={checked}
      onChange={onChange}
      name={name}
      disabled={!!disabledReason}
      label={
        <span className={styles.optionTitle}>
          {title}
          {info && (
            // Inside the label: keep the ⓘ from toggling the checkbox.
            <span onClick={(event) => event.preventDefault()}>
              <Tooltip isInfotip ariaLabel={title} content={info} />
            </span>
          )}
        </span>
      }
    />
  );
  return (
    <div className={styles.optionBlock}>
      <div className={styles.optionRow}>
        <div className={styles.optionText}>
          {disabledReason ? (
            <Tooltip content={disabledReason}>{box}</Tooltip>
          ) : (
            box
          )}
          <p className={styles.optionHint}>{hint}</p>
        </div>
        {children}
      </div>
      {checked && details && (
        <div className={styles.optionDetails}>{details}</div>
      )}
    </div>
  );
}
