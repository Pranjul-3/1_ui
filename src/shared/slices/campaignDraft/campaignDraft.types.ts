import type { CampaignChannelKey, CampaignFileCount, CampaignInputMethod, CampaignVariableSlot } from "@/shared/api/campaign";

/**
 * Everything the campaign editor needs, in one place. The UI only reads this and dispatches
 * actions; the request is built from it (entities/campaign/lib/payload.ts) and a saved campaign
 * is read back into exactly this shape (entities/campaign/lib/fromDetail.ts).
 */
export type CampaignEditorMode = "create" | "edit" | "clone";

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
  schedule: CampaignDraftSchedule;
}
