import type {
  CampaignChannelKey,
  CampaignFileCount,
  CampaignInputMethod,
  CampaignVariableSlot,
} from "@/shared/api/campaign";

/**
 * Everything the campaign editor needs, in one place. The UI only reads this and dispatches
 * actions; the request is built from it (entities/campaign/lib/payload.ts) and a saved campaign
 * is read back into exactly this shape (entities/campaign/lib/fromDetail.ts).
 */
/** "reschedule": edit a scheduled campaign; sending it calls reschedule instead of schedule (warcs). */
export type CampaignEditorMode =
  "create" | "edit" | "clone" | "reschedule" | "preview";

export type CampaignFileStatus = "uploading" | "ready" | "failed";

/** One uploaded recipient file. Its position in `files` is its index. */
export interface CampaignDraftFile {
  /** Local id (stable across renames / re-orders). */
  id: string;
  name: string;
  size: number;
  type: string;
  status: CampaignFileStatus;
  isPrimary: boolean;
  totalLines: number;
  /** Header row of the file; the array index is the column index. */
  columns: string[];
  /** Index (in `columns`) of the column holding the recipient numbers. */
  recipientColumn: number | null;
  /**
   * Header mapping, only for non-primary files: `mapping[primaryColumnIndex]` = the column index
   * in THIS file that fills that primary column (null = not mapped).
   */
  mapping: Array<number | null>;
  /** First rows of the file (header row first) for the preview modal. */
  preview: string[][];
  /** The recipient-column modal is asked once per file; true after the user confirmed it. */
  columnConfirmed: boolean;
  /** Non-primary files: the header-mapping modal was confirmed. */
  mappingConfirmed: boolean;
}

export interface CampaignDraftSender {
  /** WhatsApp */
  wabaId: string | null;
  phoneNumbers: string[];
  /** RCS */
  profileName: string | null;
  messageTypeId: number | null;
}

export interface CampaignDraftTemplate {
  id: string | null;
  name: string;
  /** Variable slots of the template; `variables[i]` holds the value of `slots[i]`. */
  slots: CampaignVariableSlot[];
}

export type CampaignVariableMode = "column" | "static";

export interface CampaignDraftVariable {
  mode: CampaignVariableMode;
  /** Column index in the primary file (mode "column"). */
  column: number | null;
  /** Fixed text, or a URL for media / link variables (mode "static"). */
  value: string;
  /** Media uploaded from this device: its file name (the URL is in `value`). */
  fileName?: string;
}

export interface CampaignDraftOptions {
  removeDuplicates: boolean;
  useDefaultCountryCode: boolean;
  /** e.g. "+91" (sent as country_code) */
  countryCode: string;
  /** Country picked in the dropdown (several countries can share a code, e.g. +1). */
  countryIso: string;
}

/* ---------- additional settings (warcs url_shortener + expiry, no template-TTL rules) ---------- */

export type ExpiryUnit = "s" | "m" | "h" | "d";

export interface CampaignDraftSettings {
  shortener: {
    enabled: boolean;
    domain: string;
    trackLocation: boolean;
    /** "all": every eligible variable; "selected": only `placeholders`. */
    scope: "all" | "selected";
    placeholders: string[];
  };
  expiry: {
    enabled: boolean;
    /** "duration": ttl like "30m"; "until": a fixed date and time. */
    mode: "duration" | "until";
    amount: string;
    unit: ExpiryUnit;
    /** Browser-local "yyyy-MM-dd HH:mm:ss". */
    until: string;
  };
}

/* ---------- batching (warcs BatchingManagement) ---------- */

export type BatchMethod = "all" | "split" | "manual";

export interface CampaignDraftManualBatch {
  id: string;
  size: number;
  /** Browser-local "yyyy-MM-dd HH:mm:ss". */
  time: string;
}

export interface CampaignDraftBatching {
  method: BatchMethod;
  /** Split: number of equal batches (the batches themselves are computed, never stored). */
  count: number;
  /** Gap between split batches, "HH:MM:SS". */
  interval: string;
  manual: CampaignDraftManualBatch[];
}

/* ---------- repeat (warcs recurrence) ---------- */

export type RepeatFrequency =
  "daily" | "weekly" | "monthly" | "yearly" | "custom";
export type RepeatIntervalType = "every" | "alternate" | "after";
export type RepeatEnd = "never" | "after" | "on";

export interface CampaignDraftRepeat {
  enabled: boolean;
  frequency: RepeatFrequency;
  intervalType: RepeatIntervalType;
  /** "after N": N (2 or more). */
  intervalValue: number;
  /** "monday"… (weekly). */
  days: string[];
  /** 1–31 (monthly, yearly). */
  dates: number[];
  /** "jan"… (yearly). */
  months: string[];
  /** Custom: browser-local date-times. */
  specificDates: string[];
  end: RepeatEnd;
  occurrences: number;
  /** Browser-local "yyyy-MM-dd HH:mm:ss". */
  endDate: string;
}

/** Test campaign (warcs CampaignTestModal): up to 5 numbers and a value for each template variable. */
export interface CampaignDraftTest {
  /** The number being typed (added to `numbers` with Add / Enter). */
  input: string;
  numbers: string[];
  /** Typed value per template slot index (prefilled from Fixed text when not typed). */
  values: Record<number, string>;
}

export interface CampaignDraftSchedule {
  startNow: boolean;
  /** Browser-local "yyyy-MM-dd HH:mm:ss" when not starting now. */
  time: string;
}

/** Phonebook recipients: chosen groups and their total contacts (GET getCount per group). */
export interface CampaignDraftPhonebook {
  groupIds: string[];
  groupNames: string[];
  count: number;
}

export interface CampaignDraftState {
  mode: CampaignEditorMode;
  /** Given by the name check (create) or the saved campaign (edit / clone). */
  campaignId: string | null;
  /** The status the campaign had when it was opened (edit / clone / …); "" for a new one. */
  sourceStatus: string;
  /** Files whose processing failed (their process key): not retried until something changes. */
  processFailedKey: string | null;
  title: string;
  /** Title that the backend confirmed as free (null = not checked yet). */
  checkedTitle: string | null;
  channel: CampaignChannelKey | null;
  sender: CampaignDraftSender;
  template: CampaignDraftTemplate;
  /** Upload (files), Copy Paste (one generated "pasted_numbers.csv") or Phonebook (groups). */
  method: CampaignInputMethod;
  /** Copy Paste: the numbers as typed. */
  pastedText: string;
  phonebook: CampaignDraftPhonebook;
  files: CampaignDraftFile[];
  /** "Exclude numbers": these files' numbers are left out (uploaded as fileType "exclude", never processed). */
  excludeNumbers: boolean;
  excludeFiles: CampaignDraftFile[];
  /** Result of "process files"; cleared by any change to the files. */
  counts: CampaignFileCount[] | null;
  options: CampaignDraftOptions;
  variables: CampaignDraftVariable[];
  settings: CampaignDraftSettings;
  batching: CampaignDraftBatching;
  repeat: CampaignDraftRepeat;
  test: CampaignDraftTest;
  schedule: CampaignDraftSchedule;
}
