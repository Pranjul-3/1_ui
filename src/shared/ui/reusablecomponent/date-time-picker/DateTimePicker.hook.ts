import { useEffect, useId, useRef, useState } from "react";
import { useFloatingPosition } from "@/shared/lib/useFloatingPosition";
import {
  DATE_TIME_PANEL_MAX_HEIGHT,
  DATE_TIME_PANEL_WIDTH,
} from "./DateTimePicker.config";
import type {
  DateTimeParts,
  DateTimePickerProps,
} from "./DateTimePicker.types";
import {
  dayStart,
  format,
  parse,
  partsOf,
  sameDay,
  toDate,
} from "./lib/dateTime";

export function useDateTimePicker({
  value,
  onChange,
  min,
  disabled,
}: DateTimePickerProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const position = useFloatingPosition(anchorRef, panelRef, {
    open,
    maxHeight: DATE_TIME_PANEL_MAX_HEIGHT,
    minWidth: DATE_TIME_PANEL_WIDTH,
  });

  // Minimum is read when the panel opens, so "now" is really now.
  const [minDate, setMinDate] = useState<Date | null>(null);
  const [draft, setDraft] = useState<DateTimeParts | null>(null);
  const [view, setView] = useState({ year: 0, month: 0 });

  const openPanel = () => {
    if (disabled) return;
    const minNow = min === "now" ? new Date() : min ? new Date(min) : null;
    // Whole seconds only, like the value format.
    minNow?.setMilliseconds(0);
    setMinDate(minNow);
    const current = parse(value);
    const start = current ?? partsOf(minNow ?? new Date());
    setDraft(current);
    setView({ year: start.year, month: start.month });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !anchorRef.current?.contains(t))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const minParts = minDate ? partsOf(minDate) : null;
  const isDayDisabled = (day: number) =>
    !!minDate &&
    dayStart(view.year, view.month, day) <
      dayStart(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
  /** On the minimum day, earlier hours / minutes / seconds are disabled. */
  const isTimeDisabled = (unit: "hour" | "minute" | "second", n: number) => {
    if (!draft || !minParts || !sameDay(draft, minParts)) return false;
    const candidate = {
      ...draft,
      [unit]: n,
      ...(unit === "hour"
        ? { minute: 59, second: 59 }
        : unit === "minute"
          ? { second: 59 }
          : {}),
    };
    return toDate(candidate) < (minDate as Date);
  };

  /** Keeps the draft at or after the minimum. */
  const clampToMin = (p: DateTimeParts): DateTimeParts =>
    minDate && toDate(p) < minDate ? partsOf(minDate) : p;

  const selectDay = (day: number) => {
    const base = draft ?? { ...partsOf(minDate ?? new Date()), second: 0 };
    setDraft(clampToMin({ ...base, year: view.year, month: view.month, day }));
  };
  const setTime = (unit: "hour" | "minute" | "second", n: number) =>
    draft && setDraft(clampToMin({ ...draft, [unit]: n }));

  const shiftMonth = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  const canGoBack =
    !minDate ||
    new Date(view.year, view.month, 1) >
      new Date(minDate.getFullYear(), minDate.getMonth(), 1);

  const isValid = !!draft && (!minDate || toDate(draft) >= minDate);

  return {
    id,
    open,
    anchorRef,
    panelRef,
    position,
    openPanel,
    toggle: () => (open ? setOpen(false) : openPanel()),
    view,
    shiftMonth,
    canGoBack,
    draft,
    selectDay,
    setTime,
    isDayDisabled,
    isTimeDisabled,
    isValid,
    today: partsOf(new Date()),
    setNow: () => setDraft(clampToMin(partsOf(new Date()))),
    apply: () => {
      if (!draft || !isValid) return;
      onChange(format(draft));
      setOpen(false);
    },
    clear: () => {
      onChange("");
      setOpen(false);
    },
  };
}
