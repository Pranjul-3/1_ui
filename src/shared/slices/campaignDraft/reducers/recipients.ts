import type { PayloadAction } from "@reduxjs/toolkit";
import type {
  CampaignFileCount,
  CampaignInputMethod,
} from "@/shared/api/campaign";
import {
  autoMatch,
  fileById,
  primaryOf,
  resetMappings,
  syncRecipientMapping,
} from "../campaignDraft.helpers";
import type {
  CampaignDraftFile,
  CampaignDraftOptions,
  CampaignDraftState,
} from "../campaignDraft.types";

/** Recipients: input method, pasted numbers, phonebook, exclude files, uploaded files and their mapping, processing, options. */
export const recipientsReducers = {
  /* ---------- recipients ---------- */

  /** Another method: everything the previous method collected is dropped. */
  methodChosen(
    state: CampaignDraftState,
    action: PayloadAction<CampaignInputMethod>,
  ) {
    if (state.method === action.payload) return;
    state.method = action.payload;
    state.files = [];
    state.counts = null;
    state.pastedText = "";
    state.phonebook = { groupIds: [], groupNames: [], count: 0 };
    state.variables.forEach((v) => {
      v.column = null;
    });
  },
  pastedTextChanged(state: CampaignDraftState, action: PayloadAction<string>) {
    state.pastedText = action.payload;
  },
  phonebookGroupsChosen(
    state: CampaignDraftState,
    action: PayloadAction<{ groupIds: string[]; groupNames: string[] }>,
  ) {
    // The count belongs to the old groups: the campaign listener counts the new ones.
    state.phonebook = { ...state.phonebook, ...action.payload, count: 0 };
  },
  phonebookCounted(state: CampaignDraftState, action: PayloadAction<number>) {
    state.phonebook.count = action.payload;
  },

  /* ---------- exclude files (no primary, mapping or processing) ---------- */

  excludeToggled(state: CampaignDraftState, action: PayloadAction<boolean>) {
    state.excludeNumbers = action.payload;
    if (!action.payload) state.excludeFiles = [];
  },
  excludeFileAdded(
    state: CampaignDraftState,
    action: PayloadAction<
      Pick<CampaignDraftFile, "id" | "name" | "size" | "type">
    >,
  ) {
    state.excludeFiles.push({
      ...action.payload,
      status: "uploading",
      isPrimary: false,
      totalLines: 0,
      columns: [],
      recipientColumn: null,
      mapping: [],
      preview: [],
      columnConfirmed: true,
      mappingConfirmed: true,
    });
  },
  excludeFileUploaded(
    state: CampaignDraftState,
    action: PayloadAction<{
      id: string;
      columns: string[];
      totalLines: number;
      preview: string[][];
    }>,
  ) {
    const file = state.excludeFiles.find((f) => f.id === action.payload.id);
    if (!file) return;
    file.status = "ready";
    file.columns = action.payload.columns;
    file.totalLines = action.payload.totalLines;
    file.preview = action.payload.preview;
  },
  excludeFileFailed(state: CampaignDraftState, action: PayloadAction<string>) {
    const file = state.excludeFiles.find((f) => f.id === action.payload);
    if (file) file.status = "failed";
  },
  excludeFileRemoved(state: CampaignDraftState, action: PayloadAction<string>) {
    state.excludeFiles = state.excludeFiles.filter(
      (f) => f.id !== action.payload,
    );
  },

  /* ---------- files ---------- */

  /** Upload started. The first file becomes the primary one. */
  fileAdded(
    state: CampaignDraftState,
    action: PayloadAction<
      Pick<CampaignDraftFile, "id" | "name" | "size" | "type">
    >,
  ) {
    state.files.push({
      ...action.payload,
      status: "uploading",
      isPrimary: state.files.length === 0,
      totalLines: 0,
      columns: [],
      recipientColumn: null,
      mapping: [],
      preview: [],
      columnConfirmed: false,
      mappingConfirmed: false,
    });
    state.counts = null;
  },
  /** Upload answered with the header row. */
  fileUploaded(
    state: CampaignDraftState,
    action: PayloadAction<{
      id: string;
      columns: string[];
      totalLines: number;
      preview: string[][];
      recipientColumn: number;
    }>,
  ) {
    const file = fileById(state, action.payload.id);
    if (!file) return;
    file.status = "ready";
    // A new ready file changes the recipients: counts are stale.
    state.counts = null;
    file.columns = action.payload.columns;
    file.totalLines = action.payload.totalLines;
    file.preview = action.payload.preview;
    // Best guess; the user can change it inline.
    file.recipientColumn = action.payload.columns.length
      ? action.payload.recipientColumn
      : null;
    file.columnConfirmed = file.recipientColumn !== null;
    file.mappingConfirmed = true;
    const width = primaryOf(state)?.columns.length ?? 0;
    if (file.isPrimary) resetMappings(state);
    else
      file.mapping = Array.from({ length: width }, (_, i) =>
        autoMatch(primaryOf(state)?.columns[i], file.columns),
      );
    syncRecipientMapping(state);
  },
  fileFailed(state: CampaignDraftState, action: PayloadAction<string>) {
    const file = fileById(state, action.payload);
    if (file) file.status = "failed";
  },
  fileRemoved(state: CampaignDraftState, action: PayloadAction<string>) {
    const removed = fileById(state, action.payload);
    state.files = state.files.filter((f) => f.id !== action.payload);
    state.counts = null;
    if (removed?.isPrimary && state.files[0]) {
      state.files[0].isPrimary = true;
      resetMappings(state);
      const primary = primaryOf(state);
      state.files.forEach((f) => {
        if (!f.isPrimary)
          f.mapping = f.mapping.map((_, i) =>
            autoMatch(primary?.columns[i], f.columns),
          );
      });
    }
    syncRecipientMapping(state);
  },
  primaryChosen(state: CampaignDraftState, action: PayloadAction<string>) {
    if (primaryOf(state)?.id === action.payload) return;
    state.files.forEach((f) => {
      f.isPrimary = f.id === action.payload;
    });
    state.counts = null;
    resetMappings(state);
    const primary = primaryOf(state);
    state.files.forEach((f) => {
      if (!f.isPrimary)
        f.mapping = f.mapping.map((_, i) =>
          autoMatch(primary?.columns[i], f.columns),
        );
    });
    syncRecipientMapping(state);
  },
  /** Recipient column picked inline. */
  recipientColumnChosen(
    state: CampaignDraftState,
    action: PayloadAction<{ id: string; column: number }>,
  ) {
    const file = fileById(state, action.payload.id);
    if (!file) return;
    file.recipientColumn = action.payload.column;
    file.columnConfirmed = true;
    state.counts = null;
    syncRecipientMapping(state);
  },
  /** Header mapping: `primaryColumn` of the primary file ← `column` of this file. */
  columnMapped(
    state: CampaignDraftState,
    action: PayloadAction<{
      id: string;
      primaryColumn: number;
      column: number | null;
    }>,
  ) {
    const file = fileById(state, action.payload.id);
    // The recipient row is locked (kept by syncRecipientMapping).
    if (
      !file ||
      action.payload.primaryColumn === primaryOf(state)?.recipientColumn
    )
      return;
    file.mapping[action.payload.primaryColumn] = action.payload.column;
  },
  /** After a refresh: uploads that were running can't finish, so they show as failed (remove + upload again). */
  interruptedUploadsFailed(state: CampaignDraftState) {
    [...state.files, ...state.excludeFiles].forEach((f) => {
      if (f.status === "uploading") f.status = "failed";
    });
  },
  /** start_processing failed for these files (their process key). */
  filesProcessFailed(state: CampaignDraftState, action: PayloadAction<string>) {
    state.processFailedKey = action.payload;
  },
  filesProcessed(
    state: CampaignDraftState,
    action: PayloadAction<CampaignFileCount[]>,
  ) {
    state.counts = action.payload;
    state.processFailedKey = null;
  },

  optionsChanged(
    state: CampaignDraftState,
    action: PayloadAction<Partial<CampaignDraftOptions>>,
  ) {
    state.options = { ...state.options, ...action.payload };
    if ("removeDuplicates" in action.payload) state.counts = null;
  },
};
