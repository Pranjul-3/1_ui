import { CalendarClock, Zap } from "lucide-react";
import {
  CAMPAIGN_EDITOR_TEXT as T,
  DURATION_FIELD_TEXT,
} from "@/shared/config/constants";
import { campaignDraftActions as A } from "@/shared/slices";
import {
  DateTimePicker,
  RadioGroup,
  fromLocalDateTime,
  toLocalDateTime,
} from "@/shared/ui/reusablecomponent";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

const HOUR_MS = 3_600_000;
const MORNING_HOUR = 9;
/** Quick picks start on a round 5 minutes. */
const ROUND_MS = 5 * 60_000;

/** Quick picks, worked out from "now" when clicked (browser-local time). */
const QUICK_PICKS: Array<{ label: string; at: (now: Date) => Date }> = [
  {
    label: T.schedule.inHour,
    at: (now) =>
      new Date(Math.ceil((now.getTime() + HOUR_MS) / ROUND_MS) * ROUND_MS),
  },
  {
    label: T.schedule.tomorrow,
    at: (now) => {
      const d = new Date(now);
      d.setDate(d.getDate() + 1);
      d.setHours(MORNING_HOUR, 0, 0, 0);
      return d;
    },
  },
  {
    label: T.schedule.nextMonday,
    at: (now) => {
      const d = new Date(now);
      d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
      d.setHours(MORNING_HOUR, 0, 0, 0);
      return d;
    },
  },
];

/**
 * Schedule (warcs execution type): start right after launch, or at a browser-local date and time
 * (with quick picks), and when it starts in one line. Locked while Set batches decide the start.
 */
export function ScheduleSection({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const { draft, dispatch } = e;
  const { startNow, time } = draft.schedule;
  const set = (patch: Parameters<typeof A.scheduleChanged>[0]) =>
    dispatch(A.scheduleChanged(patch));

  return (
    <EditorSection
      section="schedule"
      issues={e.issuesOf("schedule")}
      // Set batches: the earliest batch time is the start (warcs), so there is nothing to pick here.
      locked={e.sectionsLocked || draft.batching.method === "manual"}
      lockedReason={e.sectionsLocked ? undefined : T.batching.scheduleByBatches}
      open={e.isSectionOpen("schedule")}
      onOpenChange={(o) => e.setSectionOpen("schedule", o)}
    >
      <RadioGroup
        name="campaign-schedule"
        variant="card"
        direction="horizontal"
        value={startNow ? "now" : "later"}
        onChange={(value) => set({ startNow: value === "now" })}
        options={[
          { value: "now", label: T.sendNow, description: T.schedule.nowHint },
          {
            value: "later",
            label: T.sendLater,
            description: T.schedule.laterHint,
          },
        ]}
      />

      {!startNow && (
        <div className={styles.scheduleLater}>
          <DateTimePicker
            label={T.scheduleAt}
            value={time}
            onChange={(v) => set({ time: v })}
            min="now"
            required
          />
          <div
            className={styles.quickPicks}
            role="group"
            aria-label={T.schedule.quick}
          >
            {QUICK_PICKS.map((q) => {
              const at = toLocalDateTime(q.at(new Date()));
              return (
                <button
                  key={q.label}
                  type="button"
                  className={styles.quickPick}
                  aria-pressed={time.slice(0, 16) === at.slice(0, 16)}
                  onClick={() => set({ time: at })}
                >
                  {q.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className={styles.repeatSummary}>
        {startNow ? (
          <Zap size={14} aria-hidden />
        ) : (
          <CalendarClock size={14} aria-hidden />
        )}
        <span>{summaryOf(startNow, time)}</span>
      </p>
    </EditorSection>
  );
}

/** "Starts Wed, 8 Oct 2026, 09:00 · in 18 h 40 min", from the draft. */
function summaryOf(startNow: boolean, time: string): string {
  if (startNow) return T.schedule.summaryNow;
  const at = fromLocalDateTime(time);
  if (!at) return T.schedule.summaryPick;
  const seconds = Math.round((at.getTime() - Date.now()) / 60_000) * 60;
  if (seconds <= 0) return T.schedule.summaryPast;
  return T.schedule.summaryAt(
    at.toLocaleString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    DURATION_FIELD_TEXT.format(seconds),
  );
}
