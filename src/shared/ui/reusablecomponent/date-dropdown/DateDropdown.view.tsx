import { cx } from "@/shared/lib";
import { DATE_DROPDOWN_TEXT } from "@/shared/config/constants";
import { Button } from "../button";
import { Dropdown } from "../dropdown";
import { useDateDropdown } from "./DateDropdown.hook";
import type { DateDropdownProps } from "./DateDropdown.types";
import styles from "./DateDropdown.module.scss";

export function DateDropdown(props: DateDropdownProps) {
  const { label = DATE_DROPDOWN_TEXT.label, disabled, className } = props;
  const d = useDateDropdown(props);

  return (
    <div className={cx(styles.root, className)}>
      <Dropdown
        label={label}
        options={d.options}
        value={d.selectedPreset}
        onChange={d.handlePresetChange}
        clearable={false}
        disabled={disabled}
        helperText={
          d.appliedCustom && !d.isEditingCustom
            ? DATE_DROPDOWN_TEXT.appliedRange(
                d.appliedCustom.from,
                d.appliedCustom.to,
              )
            : undefined
        }
      />

      {d.draft && (
        <div
          className={styles.panel}
          role="group"
          aria-label={DATE_DROPDOWN_TEXT.customRangeAria}
        >
          <div className={styles.fields}>
            <label className={styles.field}>
              <span>{DATE_DROPDOWN_TEXT.from}</span>
              <input
                type="date"
                name="date-from"
                className={styles.input}
                value={d.draft.from}
                max={d.draft.to || d.today}
                onChange={(e) => d.updateDraft("from", e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>{DATE_DROPDOWN_TEXT.to}</span>
              <input
                type="date"
                name="date-to"
                className={styles.input}
                value={d.draft.to}
                min={d.draft.from}
                max={d.today}
                onChange={(e) => d.updateDraft("to", e.target.value)}
              />
            </label>
          </div>

          {!d.isDraftValid && (
            <p className={styles.error}>{DATE_DROPDOWN_TEXT.invalidRange}</p>
          )}

          <div className={styles.actions}>
            <Button variant="outline" size="sm" onClick={d.cancelCustom}>
              {DATE_DROPDOWN_TEXT.cancel}
            </Button>
            <Button
              size="sm"
              onClick={d.applyCustom}
              disabled={!d.isDraftValid}
              disabledReason={DATE_DROPDOWN_TEXT.invalidRange}
            >
              {DATE_DROPDOWN_TEXT.apply}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
