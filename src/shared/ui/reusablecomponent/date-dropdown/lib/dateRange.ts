import type { DatePresetId, DateRange } from "../DateDropdown.types";

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar day as `YYYY-MM-DD` (never shifted by UTC conversion). */
export const toIsoDay = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const range = (from: Date, to: Date): DateRange => ({
  from: toIsoDay(from),
  to: toIsoDay(to),
});

/** Range for a preset. `custom` returns today..today as a starting point. */
export function getPresetRange(preset: DatePresetId, today: Date): DateRange {
  switch (preset) {
    case "yesterday": {
      const day = addDays(today, -1);
      return range(day, day);
    }
    case "last7Days":
      return range(addDays(today, -6), today);
    case "thisMonth":
      return range(new Date(today.getFullYear(), today.getMonth(), 1), today);
    case "lastMonth":
      return range(
        new Date(today.getFullYear(), today.getMonth() - 1, 1),
        new Date(today.getFullYear(), today.getMonth(), 0),
      );
    case "today":
    case "custom":
      return range(today, today);
  }
}

/** ISO days compare correctly as strings. */
export const isValidRange = ({ from, to }: DateRange): boolean =>
  !!from && !!to && from <= to;
