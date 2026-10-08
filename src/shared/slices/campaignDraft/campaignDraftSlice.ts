import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import { routeChanged } from "../navigation/navigationSlice";
import type {
  CampaignChannelKey,
  CampaignFileCount,
  CampaignInputMethod,
  CampaignVariableSlot,
} from "@/shared/api/campaign";
import type {
  CampaignDraftFile,
  CampaignDraftBatching,
  BatchMethod,
  CampaignDraftManualBatch,
  CampaignDraftOptions,
  CampaignDraftRepeat,
  CampaignDraftSettings,
  CampaignDraftSchedule,
  CampaignDraftSender,
  CampaignDraftState,
  CampaignDraftVariable,
  CampaignEditorMode,
} from "./campaignDraft.types";

const emptySender: CampaignDraftSender = {
  wabaId: null,
  phoneNumbers: [],
  profileName: null,
  messageTypeId: null,
};
const emptyTemplate = { id: null, name: "", slots: [] };
const emptyVariable = (): CampaignDraftVariable => ({
  mode: "column",
  column: null,
  value: "",
});

export const DEFAULT_SETTINGS: CampaignDraftSettings = {
  shortener: {
    enabled: false,
    domain: "",
    trackLocation: false,
    scope: "all",
    placeholders: [],
  },
  expiry: {
    enabled: false,
    mode: "duration",
    amount: "",
    unit: "h",
    until: "",
  },
};
export const DEFAULT_BATCHING: CampaignDraftBatching = {
  method: "all",
  count: 2,
  interval: "00:30:00",
  manual: [],
};
export const DEFAULT_REPEAT: CampaignDraftRepeat = {
  enabled: false,
  frequency: "daily",
  intervalType: "every",
  // 0 = not set: only "Every N" uses it.
  intervalValue: 0,
  days: [],
  dates: [],
  months: [],
  specificDates: [],
  end: "never",
  // 0 = not set: only "Ends after" uses it.
  occurrences: 0,
  endDate: "",
};

export const DEFAULT_COUNTRY_CODE = "+91";
export const DEFAULT_COUNTRY_ISO = "IN";

export const createInitialCampaignDraft = (
  mode: CampaignEditorMode = "create",
): CampaignDraftState => ({
  mode,
  campaignId: null,
  sourceStatus: "",
  processFailedKey: null,
  title: "",
  checkedTitle: null,
  channel: null,
  sender: emptySender,
  template: emptyTemplate,
  method: "upload",
  pastedText: "",
  phonebook: { groupIds: [], groupNames: [], count: 0 },
  files: [],
  excludeNumbers: false,
  excludeFiles: [],
  counts: null,
  options: {
    removeDuplicates: true,
    useDefaultCountryCode: false,
    countryCode: DEFAULT_COUNTRY_CODE,
    countryIso: DEFAULT_COUNTRY_ISO,
  },
  variables: [],
  settings: DEFAULT_SETTINGS,
  batching: DEFAULT_BATCHING,
  repeat: DEFAULT_REPEAT,
  test: { input: "", numbers: [], values: {} },
  schedule: { startNow: true, time: "" },
});

const primaryOf = (state: CampaignDraftState) =>
  state.files.find((f) => f.isPrimary);

/** The primary file's columns changed: every mapping into it and every column variable is stale. */
function resetMappings(state: CampaignDraftState) {
  const width = primaryOf(state)?.columns.length ?? 0;
  state.files.forEach((f) => {
    f.mapping = f.isPrimary ? [] : Array.from({ length: width }, () => null);
    f.mappingConfirmed = true;
  });
  state.variables.forEach((v) => {
    v.column = null;
  });
}

/**
 * The recipient columns always match: in every non-primary file, the primary file's recipient column is
 * filled from that file's own recipient column (locked in the UI). Runs after anything that changes either.
 */
function syncRecipientMapping(state: CampaignDraftState) {
  const primary = primaryOf(state);
  const target = primary?.recipientColumn;
  if (!primary || target === null || target === undefined) return;
  state.files.forEach((f) => {
    if (f.isPrimary || f.status !== "ready" || f.recipientColumn === null)
      return;
    if (f.mapping.length < primary.columns.length)
      f.mapping = primary.columns.map((_, i) => f.mapping[i] ?? null);
    // The recipient column is used once only: drop it from any other row.
    f.mapping = f.mapping.map((m, i) =>
      i !== target && m === f.recipientColumn ? null : m,
    );
    f.mapping[target] = f.recipientColumn;
  });
}

const fileById = (state: CampaignDraftState, id: string) =>
  state.files.find((f) => f.id === id);

/**
 * The one way to set (or clear) the template: everything tied to its variables starts over —
 * the variable mapping, the URL shortener (its chosen variables) and the test values.
 */
function setTemplate(
  state: CampaignDraftState,
  template: CampaignDraftState["template"],
) {
  state.template = template;
  state.variables = template.slots.map(emptyVariable);
  state.settings.shortener = DEFAULT_SETTINGS.shortener;
  state.test.values = {};
}

export const campaignDraftSlice = createSlice({
  name: "campaignDraft",
  initialState: createInitialCampaignDraft(),
  reducers: {
    /** New editor session (create), or a saved campaign read back by fromDetail (edit / clone). */
    draftStarted: (_state, action: PayloadAction<CampaignDraftState>) =>
      action.payload,
    draftCleared: () => createInitialCampaignDraft(),

    titleChanged(state, action: PayloadAction<string>) {
      state.title = action.payload;
    },
    /** Name check passed: the title is free and the campaign has its id. */
    titleConfirmed(
      state,
      action: PayloadAction<{ title: string; campaignId: string }>,
    ) {
      state.checkedTitle = action.payload.title;
      state.campaignId = action.payload.campaignId;
    },

    /**
     * Another channel (warcs useChannelSwitchReset): sender, template and variables belong to the old one;
     * uploaded files stay, and are counted again for the new channel (processing takes the channel id).
     */
    /** Another channel: sender, template (and all it drives) and every additional setting start over. */
    channelChosen(state, action: PayloadAction<CampaignChannelKey>) {
      if (state.channel === action.payload) return;
      state.channel = action.payload;
      state.sender = emptySender;
      setTemplate(state, emptyTemplate);
      // Settings differ per channel (e.g. message expiry is RCS only): nothing carries over.
      state.settings = DEFAULT_SETTINGS;
      state.counts = null;
    },
    /** Changing the WABA / profile / message type drops the template (its list depends on them). */
    senderChanged(state, action: PayloadAction<Partial<CampaignDraftSender>>) {
      const next = { ...state.sender, ...action.payload };
      const keyChanged =
        next.wabaId !== state.sender.wabaId ||
        next.profileName !== state.sender.profileName ||
        next.messageTypeId !== state.sender.messageTypeId;
      state.sender = next;
      if (keyChanged) setTemplate(state, emptyTemplate);
    },

    templateChosen(
      state,
      action: PayloadAction<{
        id: string;
        name: string;
        slots: CampaignVariableSlot[];
      }>,
    ) {
      setTemplate(state, action.payload);
    },
    templateCleared(state) {
      setTemplate(state, emptyTemplate);
    },
    /** A variable holds only the value of its mode: a column, or fixed text / URL (switching mode clears the other). */
    variableChanged(
      state,
      action: PayloadAction<{
        index: number;
        patch: Partial<CampaignDraftVariable>;
      }>,
    ) {
      const v = state.variables[action.payload.index];
      if (!v) return;
      const previousMode = v.mode;
      Object.assign(v, action.payload.patch);
      if (v.mode === "column") {
        v.value = "";
        delete v.fileName;
        if (previousMode !== "column" && !("column" in action.payload.patch))
          v.column = null;
      } else {
        v.column = null;
        if (previousMode !== "static" && !("value" in action.payload.patch)) {
          v.value = "";
          delete v.fileName;
        }
      }
    },

    /* ---------- recipients ---------- */

    /** Another method: everything the previous method collected is dropped. */
    methodChosen(state, action: PayloadAction<CampaignInputMethod>) {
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
    pastedTextChanged(state, action: PayloadAction<string>) {
      state.pastedText = action.payload;
    },
    phonebookGroupsChosen(
      state,
      action: PayloadAction<{ groupIds: string[]; groupNames: string[] }>,
    ) {
      // The count belongs to the old groups: the campaign listener counts the new ones.
      state.phonebook = { ...state.phonebook, ...action.payload, count: 0 };
    },
    phonebookCounted(state, action: PayloadAction<number>) {
      state.phonebook.count = action.payload;
    },

    /* ---------- exclude files (no primary, mapping or processing) ---------- */

    excludeToggled(state, action: PayloadAction<boolean>) {
      state.excludeNumbers = action.payload;
      if (!action.payload) state.excludeFiles = [];
    },
    excludeFileAdded(
      state,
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
      state,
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
    excludeFileFailed(state, action: PayloadAction<string>) {
      const file = state.excludeFiles.find((f) => f.id === action.payload);
      if (file) file.status = "failed";
    },
    excludeFileRemoved(state, action: PayloadAction<string>) {
      state.excludeFiles = state.excludeFiles.filter(
        (f) => f.id !== action.payload,
      );
    },

    /* ---------- files ---------- */

    /** Upload started. The first file becomes the primary one. */
    fileAdded(
      state,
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
      state,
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
    fileFailed(state, action: PayloadAction<string>) {
      const file = fileById(state, action.payload);
      if (file) file.status = "failed";
    },
    fileRemoved(state, action: PayloadAction<string>) {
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
    primaryChosen(state, action: PayloadAction<string>) {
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
      state,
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
      state,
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
    interruptedUploadsFailed(state) {
      [...state.files, ...state.excludeFiles].forEach((f) => {
        if (f.status === "uploading") f.status = "failed";
      });
    },
    /** start_processing failed for these files (their process key). */
    filesProcessFailed(state, action: PayloadAction<string>) {
      state.processFailedKey = action.payload;
    },
    filesProcessed(state, action: PayloadAction<CampaignFileCount[]>) {
      state.counts = action.payload;
      state.processFailedKey = null;
    },

    optionsChanged(
      state,
      action: PayloadAction<Partial<CampaignDraftOptions>>,
    ) {
      state.options = { ...state.options, ...action.payload };
      if ("removeDuplicates" in action.payload) state.counts = null;
    },
    /* ---------- additional settings ---------- */
    shortenerChanged(
      state,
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
      state,
      action: PayloadAction<Partial<CampaignDraftSettings["expiry"]>>,
    ) {
      state.settings.expiry = { ...state.settings.expiry, ...action.payload };
      if (!state.settings.expiry.enabled)
        state.settings.expiry = { ...DEFAULT_SETTINGS.expiry };
    },

    /* ---------- batching ---------- */
    batchingChanged(
      state,
      action: PayloadAction<Partial<Omit<CampaignDraftBatching, "manual">>>,
    ) {
      state.batching = { ...state.batching, ...action.payload };
    },
    /**
     * Another way to send: batching starts over from the defaults (nothing from the old method stays).
     * Set batches starts with one batch holding every valid recipient at the given time.
     */
    batchMethodChosen(
      state,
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
        manual:
          method === "manual" ? [{ id: "batch-1", size: total, time }] : [],
      };
    },
    manualBatchAdded(state, action: PayloadAction<CampaignDraftManualBatch>) {
      state.batching.manual.push(action.payload);
    },
    manualBatchChanged(
      state,
      action: PayloadAction<{
        id: string;
        patch: Partial<Omit<CampaignDraftManualBatch, "id">>;
      }>,
    ) {
      const batch = state.batching.manual.find(
        (b) => b.id === action.payload.id,
      );
      if (batch) Object.assign(batch, action.payload.patch);
    },
    /** Removing a batch gives its recipients to the batch above (the next one when it was the first). */
    manualBatchRemoved(state, action: PayloadAction<string>) {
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
    repeatChanged(state, action: PayloadAction<Partial<CampaignDraftRepeat>>) {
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

    /* ---------- test campaign ---------- */
    testInputChanged(state, action: PayloadAction<string>) {
      state.test.input = action.payload;
    },
    /** The typed number becomes a chip (the caller has checked it). */
    testNumberAdded(state) {
      state.test.numbers.push(state.test.input.trim());
      state.test.input = "";
    },
    testNumberRemoved(state, action: PayloadAction<string>) {
      state.test.numbers = state.test.numbers.filter(
        (n) => n !== action.payload,
      );
    },
    /** Closing the test dialog: nothing of it stays. */
    testCleared(state) {
      state.test = { input: "", numbers: [], values: {} };
    },
    testValueChanged(
      state,
      action: PayloadAction<{ index: number; value: string }>,
    ) {
      state.test.values[action.payload.index] = action.payload.value;
    },

    scheduleChanged(
      state,
      action: PayloadAction<Partial<CampaignDraftSchedule>>,
    ) {
      state.schedule = { ...state.schedule, ...action.payload };
      // Send immediately: no repeat (it needs a scheduled start), so nothing of it stays.
      if (action.payload.startNow && state.batching.method !== "manual")
        state.repeat = { ...DEFAULT_REPEAT };
    },
  },
  // Kept on the create / edit / clone pages (also across a refresh); cleared when the user leaves them.
  extraReducers: (builder) => {
    builder.addCase(routeChanged, (_state, action) => {
      if (!action.payload.pathname.startsWith(`${ROUTE_PATHS.campaign}/`))
        return createInitialCampaignDraft();
    });
  },
  selectors: {
    selectCampaignDraft: (state) => state,
  },
});

/** Same header name (case-insensitive) in the other file, else not mapped. */
function autoMatch(
  header: string | undefined,
  columns: string[],
): number | null {
  if (!header) return null;
  const index = columns.findIndex(
    (c) => c.trim().toLowerCase() === header.trim().toLowerCase(),
  );
  return index >= 0 ? index : null;
}

export const campaignDraftActions = campaignDraftSlice.actions;
export const { selectCampaignDraft } = campaignDraftSlice.selectors;
