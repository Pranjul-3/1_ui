import type { PayloadAction } from "@reduxjs/toolkit";
import {
  DEFAULT_BATCHING,
  DEFAULT_REPEAT,
  DEFAULT_SETTINGS,
} from "../campaignDraft.defaults";
import type {
  BatchMethod,
  CampaignDraftBatching,
  CampaignDraftManualBatch,
  CampaignDraftRepeat,
  CampaignDraftSchedule,
  CampaignDraftSettings,
  CampaignDraftState,
} from "../campaignDraft.types";

/** How it is sent: additional settings, batching, repeat and schedule. */
export const deliveryReducers = {
  /* ---------- additional settings ---------- */
  shortenerChanged(
    state: CampaignDraftState,
    action: PayloadAction<Partial<CampaignDraftSettings["shortener"]>>,
  ) {
    state.settings.shortener = {
      ...state.settings.shortener,
      ...action.payload,
    };
    // Off = nothing kept (warcs clears it).
    if (!state.settings.shortener.enabled)
      state.settings.shortener = { ...DEFAULT_SETTINGS.shortener };
  },
  expiryChanged(
    state: CampaignDraftState,
    action: PayloadAction<Partial<CampaignDraftSettings["expiry"]>>,
  ) {
    state.settings.expiry = { ...state.settings.expiry, ...action.payload };
    if (!state.settings.expiry.enabled)
      state.settings.expiry = { ...DEFAULT_SETTINGS.expiry };
  },

  /* ---------- batching ---------- */
  batchingChanged(
    state: CampaignDraftState,
    action: PayloadAction<Partial<Omit<CampaignDraftBatching, "manual">>>,
  ) {
    state.batching = { ...state.batching, ...action.payload };
  },
  /**
   * Another way to send: batching starts over from the defaults (nothing from the old method stays).
   * Set batches starts with one batch holding every valid recipient at the given time.
   */
  batchMethodChosen(
    state: CampaignDraftState,
    action: PayloadAction<{
      method: BatchMethod;
      total: number;
      time: string;
    }>,
  ) {
    const { method, total, time } = action.payload;
    state.batching = {
      ...DEFAULT_BATCHING,
      method,
      manual: method === "manual" ? [{ id: "batch-1", size: total, time }] : [],
    };
  },
  manualBatchAdded(
    state: CampaignDraftState,
    action: PayloadAction<CampaignDraftManualBatch>,
  ) {
    state.batching.manual.push(action.payload);
  },
  manualBatchChanged(
    state: CampaignDraftState,
    action: PayloadAction<{
      id: string;
      patch: Partial<Omit<CampaignDraftManualBatch, "id">>;
    }>,
  ) {
    const batch = state.batching.manual.find((b) => b.id === action.payload.id);
    if (batch) Object.assign(batch, action.payload.patch);
  },
  /** Removing a batch gives its recipients to the batch above (the next one when it was the first). */
  manualBatchRemoved(state: CampaignDraftState, action: PayloadAction<string>) {
    const list = state.batching.manual;
    const i = list.findIndex((b) => b.id === action.payload);
    if (i < 0) return;
    const heir = list[i > 0 ? i - 1 : 1];
    if (heir) heir.size += list[i].size;
    list.splice(i, 1);
  },

  /* ---------- repeat ---------- */
  /**
   * Each switch starts its part over, so nothing from the old choice stays in Redux:
   * another frequency → interval + picks reset; another interval → N reset; another end → its value reset.
   * Values sent in the same action are kept. Switching off resets everything.
   */
  repeatChanged(
    state: CampaignDraftState,
    action: PayloadAction<Partial<CampaignDraftRepeat>>,
  ) {
    const p = action.payload;
    const prev = state.repeat;
    const D = DEFAULT_REPEAT;
    if (p.enabled === false) {
      state.repeat = { ...D };
      return;
    }
    const freq = !!p.frequency && p.frequency !== prev.frequency;
    const interval =
      freq || (!!p.intervalType && p.intervalType !== prev.intervalType);
    const end = !!p.end && p.end !== prev.end;
    state.repeat = {
      ...prev,
      ...(freq
        ? {
            intervalType: D.intervalType,
            days: [],
            dates: [],
            months: [],
            specificDates: [],
          }
        : {}),
      ...(interval ? { intervalValue: D.intervalValue } : {}),
      ...(end ? { occurrences: D.occurrences, endDate: D.endDate } : {}),
      ...p,
    };
    // Custom dates always in ascending order ("yyyy-MM-dd HH:mm:ss" sorts as text); unset ones last.
    if (p.specificDates)
      state.repeat.specificDates = [...p.specificDates].sort((a, b) =>
        !a ? 1 : !b ? -1 : a.localeCompare(b),
      );
  },

  scheduleChanged(
    state: CampaignDraftState,
    action: PayloadAction<Partial<CampaignDraftSchedule>>,
  ) {
    state.schedule = { ...state.schedule, ...action.payload };
    // Send immediately: no repeat (it needs a scheduled start), so nothing of it stays.
    if (action.payload.startNow && state.batching.method !== "manual")
      state.repeat = { ...DEFAULT_REPEAT };
  },
};
