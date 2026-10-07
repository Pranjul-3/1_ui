import type { CampaignRecurrence } from "@/shared/api/campaign";
import type {
  CampaignDraftRepeat,
  RepeatEnd,
  RepeatFrequency,
  RepeatIntervalType,
} from "@/shared/slices";
import {
  fromLocalDateTime,
  toLocalDateTime,
} from "@/shared/ui/reusablecomponent";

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

const iso = (local: string) => fromLocalDateTime(local)?.toISOString() ?? "";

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
          ? r.specificDates.map(iso).filter(Boolean)
          : [],
    },
    end_condition: {
      end_type: r.end === "never" ? "" : r.end,
      occurrence_count: r.end === "after" ? r.occurrences : 0,
      end_date: r.end === "on" ? iso(r.endDate) || null : null,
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
  const local = (value: string) => {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : toLocalDateTime(d);
  };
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
    specificDates: (data.specific_dates ?? []).map(local).filter(Boolean),
    end,
    occurrences:
      end === "after" ? rec.end_condition.occurrence_count : base.occurrences,
    endDate:
      end === "on" && rec.end_condition.end_date
        ? local(rec.end_condition.end_date)
        : "",
  };
}

export function repeatIssues(
  r: CampaignDraftRepeat,
  now: Date,
): Array<
  | "days"
  | "dates"
  | "months"
  | "specific"
  | "interval"
  | "occurrences"
  | "endDate"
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
    (!r.specificDates.length ||
      r.specificDates.some((d) => !fromLocalDateTime(d)))
  )
    out.push("specific");
  if (
    r.frequency !== "custom" &&
    r.intervalType === "after" &&
    !(r.intervalValue >= 2)
  )
    out.push("interval");
  if (r.end === "after" && !(r.occurrences >= 1)) out.push("occurrences");
  if (r.end === "on") {
    const at = fromLocalDateTime(r.endDate);
    if (!at || at.getTime() <= now.getTime()) out.push("endDate");
  }
  return out;
}
