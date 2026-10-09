import type {
  CampaignDraftBatching,
  CampaignDraftRepeat,
  CampaignDraftSender,
  CampaignDraftSettings,
  CampaignDraftState,
  CampaignDraftVariable,
  CampaignEditorMode,
} from "./campaignDraft.types";

// Starting values of a campaign draft (also the target of "reset" reducers).

export const emptySender: CampaignDraftSender = {
  wabaId: null,
  phoneNumbers: [],
  profileName: null,
  messageTypeId: null,
};
export const emptyTemplate = { id: null, name: "", slots: [] };
export const emptyVariable = (): CampaignDraftVariable => ({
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
