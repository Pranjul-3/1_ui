import { CalendarClock, ChevronLeft, ChevronRight } from "lucide-react";
import { createPortal } from "react-dom";
import { DATE_TIME_PICKER_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Button } from "../button";
import { WEEK_STARTS_ON } from "./DateTimePicker.config";
import { useDateTimePicker } from "./DateTimePicker.hook";
import type { DateTimePickerProps } from "./DateTimePicker.types";
import {
  monthGrid,
  monthLabel,
  pad,
  range,
  sameDay,
  weekdayNames,
} from "./lib/dateTime";
import styles from "./DateTimePicker.module.scss";

const UNITS = [
  { unit: "hour", count: 24, label: T.hour },
  { unit: "minute", count: 60, label: T.minute },
  { unit: "second", count: 60, label: T.second },
] as const;

/** Date + time (with seconds) picker. Value is `yyyy-MM-dd HH:mm:ss` in browser local time. */
export function DateTimePicker(props: DateTimePickerProps) {
  const {
    value,
    label,
    placeholder = T.placeholder,
    required,
    disabled,
    error,
    helperText,
    className,
  } = props;
  const p = useDateTimePicker(props);
  const message = error ?? helperText;

  return (
    <div className={cx(styles.root, className)}>
      {label && (
        <label htmlFor={`${p.id}-trigger`} className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden>
              {" "}
              *
            </span>
          )}
        </label>
      )}
      <button
        ref={p.anchorRef}
        id={`${p.id}-trigger`}
        type="button"
        className={styles.trigger}
        data-invalid={!!error || undefined}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={p.open}
        aria-describedby={message ? `${p.id}-msg` : undefined}
        onClick={p.toggle}
      >
        <span className={value ? styles.value : styles.placeholder}>
          {value || placeholder}
        </span>
        <CalendarClock size={16} aria-hidden />
      </button>
      {message && (
        <p id={`${p.id}-msg`} className={error ? styles.error : styles.helper}>
          {message}
        </p>
      )}

      {p.open &&
        createPortal(
          <div
            ref={p.panelRef}
            role="dialog"
            aria-label={label ?? T.dialog}
            className={styles.panel}
            style={{
              left: p.position?.left ?? 0,
              top: p.position?.top,
              bottom: p.position?.bottom,
              maxHeight: p.position?.maxHeight,
              visibility: p.position ? "visible" : "hidden",
            }}
          >
            <div className={styles.monthBar}>
              <Button
                variant="ghost"
                size="sm"
                icon={<ChevronLeft size={16} />}
                aria-label={T.previousMonth}
                onClick={() => p.shiftMonth(-1)}
                disabled={!p.canGoBack}
              />
              <span className={styles.month}>
                {monthLabel(p.view.year, p.view.month)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                icon={<ChevronRight size={16} />}
                aria-label={T.nextMonth}
                onClick={() => p.shiftMonth(1)}
              />
            </div>

            <div className={styles.grid} role="grid">
              {weekdayNames(WEEK_STARTS_ON).map((d, i) => (
                <span key={`w${i}`} className={styles.weekday} aria-hidden>
                  {d}
                </span>
              ))}
              {monthGrid(p.view.year, p.view.month, WEEK_STARTS_ON).map(
                (day, i) =>
                  day === null ? (
                    <span key={`e${i}`} />
                  ) : (
                    <button
                      key={day}
                      type="button"
                      className={styles.day}
                      data-selected={
                        (p.draft &&
                          sameDay(p.draft, {
                            ...p.draft,
                            year: p.view.year,
                            month: p.view.month,
                            day,
                          })) ||
                        undefined
                      }
                      data-today={
                        sameDay(p.today, {
                          ...p.today,
                          year: p.view.year,
                          month: p.view.month,
                          day,
                        }) || undefined
                      }
                      disabled={p.isDayDisabled(day)}
                      onClick={() => p.selectDay(day)}
                    >
                      {day}
                    </button>
                  ),
              )}
            </div>

            <div className={styles.time}>
              {UNITS.map(({ unit, count, label: unitLabel }) => (
                <label key={unit} className={styles.timeField}>
                  <span>{unitLabel}</span>
                  <select
                    name={`${p.id}-${unit}`}
                    value={p.draft ? p.draft[unit] : ""}
                    disabled={!p.draft}
                    onChange={(e) => p.setTime(unit, Number(e.target.value))}
                  >
                    {!p.draft && <option value="">--</option>}
                    {range(count).map((n) => (
                      <option
                        key={n}
                        value={n}
                        disabled={p.isTimeDisabled(unit, n)}
                      >
                        {pad(n)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {!p.draft && <p className={styles.helper}>{T.pickDay}</p>}

            <div className={styles.actions}>
              <Button variant="ghost" size="sm" onClick={p.setNow}>
                {T.now}
              </Button>
              <span className={styles.spacer} />
              <Button variant="outline" size="sm" onClick={p.clear}>
                {T.clear}
              </Button>
              <Button
                size="sm"
                onClick={p.apply}
                disabled={!p.isValid}
                disabledReason={T.pickValid}
              >
                {T.apply}
              </Button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
