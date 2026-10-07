import type { CampaignRecurrence } from "@/shared/api/campaign";
import type {
  CampaignDraftRepeat,
  RepeatEnd,
  RepeatFrequency,
  RepeatIntervalType,
} from "@/shared/slices";
import { fromLocalValue, localToUtc, utcToLocal } from "@/shared/lib";

// Repeat campaign (warcs recurrence builder): the request's campaign_schedule.recurrence.

export const REPEAT_FREQUENCIES: RepeatFrequency[] = [
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "custom",
];
export const WEEK_DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];
export const YEAR_MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];
export const MONTH_DATES = Array.from({ length: 31 }, (_, i) => i + 1);

/** "Every n units" for the summary: 1 = every, 2 = every other, 3+ = every N (warcs interval types). */
export const intervalCountOf = (
  r: Pick<CampaignDraftRepeat, "intervalType" | "intervalValue">,
) =>
  r.intervalType === "every"
    ? 1
    : r.intervalType === "alternate"
      ? 2
      : r.intervalValue;

/** warcs interval: every → off; alternate → 1; after N → N. */
function intervalOf(type: RepeatIntervalType, value: number) {
  if (type === "every") return { interval_enabled: false, interval_value: 0 };
  if (type === "alternate")
    return { interval_enabled: true, interval_value: 1 };
  return {
    interval_enabled: true,
    interval_value: Math.max(2, Math.floor(value)),
  };
}

export function recurrencePayload(r: CampaignDraftRepeat): CampaignRecurrence {
  return {
    frequency: r.frequency,
    frequency_data: {
      ...intervalOf(r.intervalType, r.intervalValue),
      days_of_week: r.frequency === "weekly" ? r.days : [],
      dates_of_month:
        r.frequency === "monthly" || r.frequency === "yearly" ? r.dates : [],
      months: r.frequency === "yearly" ? r.months : [],
      custom_weeks: [],
      months_of_year: r.frequency === "yearly" ? r.months : [],
      specific_dates:
        r.frequency === "custom"
          ? r.specificDates.map(localToUtc).filter(Boolean)
          : [],
    },
    end_condition: {
      end_type: r.end === "never" ? "" : r.end,
      occurrence_count: r.end === "after" ? r.occurrences : 0,
      end_date: r.end === "on" ? localToUtc(r.endDate) || null : null,
    },
  };
}

export function repeatFromPayload(
  isRecurring: boolean | undefined,
  rec: CampaignRecurrence | undefined,
  base: CampaignDraftRepeat,
): CampaignDraftRepeat {
  if (!isRecurring || !rec) return base;
  const data = rec.frequency_data;
  const frequency = (REPEAT_FREQUENCIES as string[]).includes(rec.frequency)
    ? (rec.frequency as RepeatFrequency)
    : "daily";
  const intervalType: RepeatIntervalType = !data.interval_enabled
    ? "every"
    : data.interval_value === 1
      ? "alternate"
      : "after";
  const end: RepeatEnd =
    rec.end_condition.end_type === "after"
      ? "after"
      : rec.end_condition.end_type === "on"
        ? "on"
        : "never";
  return {
    enabled: true,
    frequency,
    intervalType,
    intervalValue:
      intervalType === "after" ? data.interval_value : base.intervalValue,
    days: data.days_of_week ?? [],
    dates: data.dates_of_month ?? [],
    months: data.months_of_year?.length
      ? data.months_of_year
      : (data.months ?? []),
    specificDates: (data.specific_dates ?? []).map(utcToLocal).filter(Boolean),
    end,
    occurrences:
      end === "after" ? rec.end_condition.occurrence_count : base.occurrences,
    endDate:
      end === "on" && rec.end_condition.end_date
        ? utcToLocal(rec.end_condition.end_date)
        : "",
  };
}

/** At least this long between the campaign start and the repeat end. */
export const REPEAT_END_MIN_MS = 24 * 60 * 60 * 1000;

/** Repeat problems; `start` is when the campaign starts (custom dates and the end are measured from it). */
export function repeatIssues(
  r: CampaignDraftRepeat,
  start: Date,
): Array<
  | "days"
  | "dates"
  | "months"
  | "specific"
  | "specificPast"
  | "interval"
  | "occurrences"
  | "endDate"
  | "endTooSoon"
> {
  if (!r.enabled) return [];
  const out: ReturnType<typeof repeatIssues> = [];
  if (r.frequency === "weekly" && !r.days.length) out.push("days");
  if (
    (r.frequency === "monthly" || r.frequency === "yearly") &&
    !r.dates.length
  )
    out.push("dates");
  if (r.frequency === "yearly" && !r.months.length) out.push("months");
  if (
    r.frequency === "custom" &&
    (!r.specificDates.length || r.specificDates.some((d) => !fromLocalValue(d)))
  )
    out.push("specific");
  else if (
    r.frequency === "custom" &&
    r.specificDates.some(
      (d) => (fromLocalValue(d)?.getTime() ?? 0) <= start.getTime(),
    )
  )
    out.push("specificPast");
  if (
    r.frequency !== "custom" &&
    r.intervalType === "after" &&
    !(r.intervalValue >= 2)
  )
    out.push("interval");
  if (r.end === "after" && !(r.occurrences >= 1)) out.push("occurrences");
  if (r.end === "on") {
    const at = fromLocalValue(r.endDate);
    if (!at) out.push("endDate");
    else if (at.getTime() < start.getTime() + REPEAT_END_MIN_MS)
      out.push("endTooSoon");
  }
  return out;
}
