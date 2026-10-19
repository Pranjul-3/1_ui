// Campaign list + editor text.

export const CAMPAIGN_CHANNEL_LABELS = {
  whatsapp: "WhatsApp",
  rcs: "RCS",
} as const;

export const CAMPAIGN_LIST_TEXT = {
  title: "Campaigns",
  subtitle: "Create, run and keep track of your campaigns.",
  create: "Create campaign",
  empty: "No campaigns yet.",
  noMatch: "No campaigns match these filters.",
  live: {
    /** While something runs or is scheduled: "Live · updated 20 s ago". */
    on: (ago: string) => `Live · updated ${ago}`,
    /** Nothing running or scheduled: no automatic refresh. */
    idle: "Up to date",
    /** The last automatic refresh failed. */
    failed: (ago: string) => `Not updating · last updated ${ago}`,
    justNow: "just now",
    seconds: (n: number) => `${n} s ago`,
    minutes: (n: number) => `${n} min ago`,
  },
  /** Campaigns that arrived since the list was shown (kept off the list until the user asks). */
  newRows: (n: number) => `${n} new ${n === 1 ? "campaign" : "campaigns"}`,
  /** Next to the count bubble: "New campaigns". */
  newRowsLabel: (n: number) => `New ${n === 1 ? "campaign" : "campaigns"}`,
  showNew: "Show",
  /** Header chip: shown rows whose status changed since they were shown (with where they are now). */
  changes: {
    chip: (n: number) => `${n} changed`,
    title: "Status changes",
    fromTo: (from: string, to: string) => `${from} → ${to}`,
    page: (n: number) => `Page ${n}`,
    // Footer: live state, then the number of changes with "View".
    footerLive: "Live",
    footerIdle: "Up to date",
    footerFailed: "Not updating",
    footerCount: (n: number) => `${n} status ${n === 1 ? "change" : "changes"}`,
  },
  /** A confirmation whose campaign changed meanwhile (live refresh): it can't be confirmed any more. */
  actionUnavailable: (status: string) =>
    `This campaign is now ${status}, so this action is no longer available.`,
  campaignGone: "This campaign no longer exists.",
  /** A shown campaign whose status changed since (it stays in place). */
  statusChanged: "Status changed",
  /** …and no longer matches the status filter (it stays until the view is rebuilt). */
  leftFilter: (status: string) =>
    `Now ${status} — no longer matches this filter`,
  noValue: "—",
  search: "Search by name or template",
  channels: { all: "All channels", whatsapp: "WhatsApp", rcs: "RCS" },
  statusFilter: "Filter by status",
  allStatuses: "All",
  statuses: {
    created: "Created",
    draft: "Draft",
    tested: "Tested",
    pending: "Pending",
    rejected: "Rejected",
    scheduled: "Scheduled",
    running: "Running",
    paused: "Paused",
    completed: "Completed",
    stopped: "Stopped",
    cancelled: "Cancelled",
    failed: "Failed",
    other: "Other",
  },
  // The start, worded for each status (the one fact under the name).
  when: {
    onLaunch: "Sends when launched",
    planned: (when: string) => `Planned for ${when}`,
    starts: (when: string) => `Starts ${when}`,
    startsOnLaunch: "Starts when launched",
    runningSince: (when: string) => `Running since ${when}`,
    started: (when: string) => `Started ${when}`,
    ran: (when: string) => `Ran ${when}`,
    wasPlanned: (when: string) => `Was planned for ${when}`,
  },
  recipientsTip: (n: number) => `${n.toLocaleString()} recipients`,
  openReport: "Open report",
  noRecipients: "Recipients not processed yet",
  templateTip: (name: string) => `Template: ${name}`,
  /** warcs failure_reason: shown for any status when the campaign has one. */
  reasonTip: (reason: string) => `Reason: ${reason}`,
  actionsFor: (title: string) => `Actions for ${title}`,
  actions: {
    preview: "Preview",
    edit: "Edit",
    clone: "Clone",
    delete: "Delete",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    cancel: "Cancel",
    reschedule: "Reschedule",
    report: "Report",
  },
  // Confirmations (warcs Pause / Resume / Stop / Cancel modals).
  confirm: {
    pause: {
      title: "Pause campaign?",
      message: "Sending stops until you resume it.",
      label: "Pause",
    },
    resume: {
      title: "Resume campaign?",
      message: "Sending continues from where it paused.",
      label: "Resume",
    },
    cancel: {
      title: "Cancel campaign?",
      message: "The scheduled campaign will not be sent.",
      label: "Cancel campaign",
    },
    stop: {
      title: "Stop campaign?",
      message:
        "The campaign stops for good: it can't be paused or resumed again.",
      acknowledge: "I understand this stops the campaign permanently",
      label: "Stop",
    },
  },
  done: {
    pause: "Campaign paused.",
    resume: "Campaign resumed.",
    cancel: "Campaign cancelled.",
    stop: "Campaign stopped.",
  },
  actionFailed: "Could not update the campaign.",
  deleteTitle: "Delete campaign?",
  deleteMessage:
    "The campaign and its uploaded files are removed. This cannot be undone.",
  deleteAcknowledge: "I understand this cannot be undone",
  confirmDelete: "Delete",
  deleted: "Campaign deleted.",
  deleteFailed: "Could not delete the campaign.",
  loadFailed: "Could not load campaigns.",
  // Inline details of a line (what warcs mapper.ts shows for a campaign).
  details: {
    open: (title: string) => `Show details of ${title}`,
    title: "Campaign details",
    close: "Close details",
    actions: "Actions",
    facts: "Details",
    channel: "Channel",
    template: "Template",
    recipients: "Recipients",
    when: "Schedule",
    updatedOn: "Updated on",
    files: "Files",
    groups: "Phonebook groups",
    createdOn: "Created on",
    createdBy: "Created by",
    id: "Campaign ID",
    reason: "Reason",
    createdByTuc: (tuc: number) => `TUC_${tuc}`,
  },
} as const;

export const CAMPAIGN_CLONE_TEXT = {
  title: "Clone campaign",
  subtitle: (source: string) =>
    `A copy of "${source}" with the same files and settings.`,
  name: "New campaign name",
  defaultName: (source: string) => `${source} (copy)`,
  namePlaceholder: "Enter a name for the copy",
  cancel: "Cancel",
  proceed: "Clone",
  cloning: "Cloning…",
  failed: "Could not clone the campaign.",
} as const;

export const CAMPAIGN_EDITOR_TEXT = {
  titles: {
    create: "Create campaign",
    edit: "Edit campaign",
    clone: "Clone campaign",
    reschedule: "Reschedule campaign",
    preview: "Campaign preview",
  },
  readOnlyNote: "Read-only preview: nothing can be changed here.",
  rescheduled: "Campaign rescheduled.",
  back: "Back to campaigns",
  loading: "Loading campaign…",
  loadFailed: "Could not load the campaign.",
  sections: {
    recipients: "Recipient details",
    sender: "Sender details",
    variables: "Variable mapping",
    settings: "Additional settings",
    batching: "Batching",
    repeat: "Repeat campaign",
    schedule: "Schedule",
  },
  subtitles: {
    recipients: "Who receives the campaign.",
    sender:
      "Who the messages are sent from, and the approved template to send.",
    variables:
      "Fill each template variable from a column of the primary file, or with fixed text.",
    settings: "Short and track links, and how long messages stay valid.",
    batching: "Send to everyone at once, or in batches over time.",
    repeat: "Send the campaign again on a schedule.",
    schedule: "Send now, or pick a date and time.",
  },
  titleInfo: "Give your campaign a unique, descriptive name.",
  channelInfo: "Choose the messaging channel for your campaign.",
  check: "Check",
  checkFirst: "Check the campaign title to unlock this section.",
  alreadyChecked: "This title is already checked.",
  titlePrefix: "Campaign",
  toggleSection: (title: string) => `Show or hide ${title}`,

  // exclude files (warcs "Exclude numbers")
  exclude: {
    title: "Exclude numbers",
    hint: "Upload files with numbers that must not receive this campaign.",
    uploadMore: "Upload more exclude files",
    rows: (count: number) => `${count.toLocaleString()} numbers`,
    numbersChip: (count: number) => `${count.toLocaleString()} excluded`,
    numbersTitle: "Numbers in the exclude files",
  },

  // recipient methods (warcs methodOptions)
  method: "Recipient input method",
  methods: {
    upload: "Upload",
    copypaste: "Copy Paste",
    phonebook: "Phonebook",
  },
  methodHints: {
    upload:
      "Only .txt, .xlsx and .csv files. The first row is the column names; the primary file's columns are used for variables.",
    copypaste: "Paste numbers separated by commas or new lines.",
    phonebook: "Send to one or more phonebook groups.",
  },
  pasteLabel: "Numbers",
  pastePlaceholder: "+919876543210, 9876543211\n9876543212",
  pasteCount: (count: number) => `${count.toLocaleString()} numbers`,
  pasteFormat: "Format: +1234567890, 9876543210",
  pasteLimit: (max: number) => `Up to ${max.toLocaleString()} numbers.`,
  pasteTooMany: (max: number) =>
    `Too many numbers: the limit is ${max.toLocaleString()}.`,
  pasteAdd: "Add numbers",
  pasteClear: "Clear",
  pasteInfo: (max: number) =>
    `Format: +1234567890, 9876543210 · Up to ${max.toLocaleString()} numbers · Include country codes for international numbers`,
  pasteCountryHint: "Include country codes for international numbers",
  pasteUpdate: "Update numbers",
  pasteEmpty: "Paste at least one number.",
  pasteAdded: (count: number) => `${count.toLocaleString()} numbers added.`,
  groups: "Phonebook groups",
  groupsPlaceholder: "Select groups",
  groupsTotal: (count: number) => `${count.toLocaleString()} contacts`,
  groupsChip: (count: number) => `${count} ${count === 1 ? "group" : "groups"}`,
  groupsChipTitle: "Total groups",
  contactsChipTitle: "Total contacts",
  groupsLoading: "Counting contacts…",

  // preview
  previewTitle: "Template preview",
  previewEmpty: "Choose a sender and a template to see the preview.",
  previewLoading: "Loading preview…",

  // details
  name: "Campaign title",
  namePlaceholder: "e.g. Diwali offer",
  nameChecking: "Checking name…",
  nameFree: "Name is available.",
  nameLocked: "The name can't be changed after the campaign is created.",
  channel: "Channel",
  channelLocked: "The channel can't be changed for a saved campaign.",

  // sender
  waba: "WhatsApp Business Account",
  wabaPlaceholder: "Select a WABA",
  phoneNumbers: "Phone numbers",
  phoneNumbersPlaceholder: "Select phone numbers",
  phoneNumbersHint:
    "Several numbers can be picked only when all of them have unlimited messaging (otherwise one number).",
  phoneLimited:
    "Only one number can be used unless every selected number has unlimited messaging.",
  senderProfile: "Sender profile",
  senderProfilePlaceholder: "Select a sender profile",
  messageType: "Message type",
  messageTypePlaceholder: "Select a message type",
  selectWabaFirst: "Select a WABA first.",
  selectProfileFirst: "Select a sender profile first.",
  selectChannelFirst: "Pick a channel first.",

  // template
  template: "Template",
  templatePlaceholder: "Select an approved template",
  selectSenderFirst: "Complete the sender first.",
  noTemplates: "This sender has no approved templates.",
  noVariables: "This template has no variables.",
  variablesChip: (count: number) =>
    count === 0
      ? "No variables"
      : `${count} ${count === 1 ? "variable" : "variables"}`,
  inPreview: "Shown in the preview",

  // recipients
  nameFirst:
    "Enter a free campaign name first: files are stored under the campaign.",
  uploadLabel: "Recipient files",
  primaryHint:
    "The primary file's columns are used for variables; other files are mapped onto them.",
  remove: "Remove file",
  uploading: "Uploading…",
  primaryColumn: "Primary file column",
  thisColumn: "Column in this file",
  notMapped: "Not mapped",
  column: (index: number) => `Column ${index + 1}`,
  removeDuplicates: "Remove duplicate",
  removeDuplicatesHint:
    "Remove duplicate phone numbers across all uploaded files and lists",
  useDefaultCountryCode: "Default country code",
  useDefaultCountryCodeHint:
    "Apply a default country code to all uploaded numbers",
  useDefaultCountryCodeInfo:
    'We will be adding "+" by default to all the numbers which doesn\'t start with "+" sign. Please ensure either each number includes a country code or check the box to use the default country code for all the numbers.',
  countryCode: "Country code",
  countryOption: (code: string, name: string) => `+${code} (${name})`,
  processing: "Counting valid numbers…",
  counts: {
    file: "File",
    total: "Total",
    valid: "Valid",
    excluded: "Excluded",
    all: "All files",
  },

  // variables
  templateFirst: "Choose a template first.",
  variable: (name: string) => `{{${name}}}`,
  fromColumn: "From column",
  fixedText: "Fixed text",
  columnPlaceholder: "Select a column",
  valuePlaceholder: "Enter the text",
  primaryFirst: "Upload the primary file first.",

  // variable mapping
  vars: {
    count: (done: number, total: number) => `${done}/${total} mapped`,
    groupMapped: "Mapped variables in this section",
    search: "Search variables",
    noneMatch: "No variables match.",
    groups: {
      header: () => "Header",
      body: () => "Body",
      button: () => "Buttons",
      card: (n: number) => `Card ${n}`,
      other: () => "Other",
    },
    kinds: {
      text: () => "Text variable",
      media: (kind: string | null) =>
        `Media variable (${(kind ?? "").toLowerCase()}): a link or an uploaded file`,
      url: () => "Link variable: a full http(s) URL",
    },
    url: "URL",
    urlPlaceholder: "https://…",
    badUrl: "Enter a link starting with http:// or https://",
    uploading: "Uploading…",
    uploadHint: (kind: string) =>
      `Upload a ${kind.toLowerCase()} from this device; its link is filled in.`,
    uploadNeedsNumber: "Select a sender phone number first.",
    wrongType: (kind: string) => `Choose a ${kind.toLowerCase()} file.`,
    uploaded: (name: string) => `${name} uploaded.`,
    uploadFailed: "Upload failed. Please try again.",
    gifTooBig: "Maximum allowed GIF size is 3.5 MB.",
    mapped: "Mapped",
    notMapped: "Not mapped yet",
  },

  // additional settings
  settings: {
    shortener: "Short and track URLs",
    shortenerHint:
      "Shorten the links in the message variables and count clicks.",
    shortenerInfo:
      "Links in the chosen variables are replaced with short links on your domain, so clicks can be tracked.",
    noTemplate: "Choose a template first.",
    noVariables: "This template has no variables with links to shorten.",
    domain: "Short-link domain",
    domainPlaceholder: "Select a domain",
    trackLocation: "Track location",
    trackLocationHint: "Record the approximate location of each click.",
    scope: "Shorten links in",
    scopeAll: (n: number) => `All variables (${n})`,
    scopeSelected: "Selected variables",
    variables: "Variables",
    variablesPlaceholder: "Select variables",
    expiry: "Message expiry",
    expiryHint: "Messages not delivered in time are dropped.",
    expiryMode: "Expires",
    expiryDuration: "After a duration",
    expiryUntil: "At a date and time",
    amount: "Duration",
    amountPlaceholder: "e.g. 6",
    unit: "Unit",
    units: { s: "Seconds", m: "Minutes", h: "Hours", d: "Days" },
    until: "Expires at",
    expiryMax: "Up to 15 days.",
  },

  // batching
  batching: {
    needsRecipients:
      "Add recipients with at least one valid number first: batching splits that count.",
    method: "How to send",
    methods: {
      all: "All at once",
      split: "Split evenly",
      manual: "Set batches",
    },
    methodHints: {
      all: "Every recipient in one batch.",
      split:
        "Divide the recipients into equal batches with a gap between them.",
      manual: "Choose each batch's size and start time.",
    },
    countLabel: "Number of batches",
    fewer: "One batch fewer",
    more: "One batch more",
    countRange: (max: number) => `Between 2 and ${max} batches.`,
    gap: "Gap between batches",
    tooFewBatches: "Split needs at least 2 batches. Set to 2.",
    tooManyBatches: (max: number) =>
      `You can have at most ${max} batches (10, or the valid recipients if fewer). Reset to 2.`,
    validChip: (n: number) => `${n.toLocaleString()} valid`,
    validChipTitle: "Valid recipients to send to (contacts for a phonebook)",
    batchLimit: (max: number) =>
      `At most ${max} batches (10, or the valid recipients if fewer).`,
    splitNeedsTwo: "Needs at least 2 valid recipients to split.",
    plan: "Sending plan",
    batchesStat: (n: number) =>
      `${n.toLocaleString()} ${n === 1 ? "batch" : "batches"}`,
    sizeStat: (min: number, max: number) =>
      `${min === max ? min.toLocaleString() : `${min.toLocaleString()}–${max.toLocaleString()}`} per batch`,
    recipientsStat: (n: number) =>
      `${n.toLocaleString()} ${n === 1 ? "recipient" : "recipients"}`,
    startsWithCampaign: "Starts with the campaign",
    everyStat: (gap: string) => `Every ${gap}`,
    firstAt: "First batch",
    lastAt: "Last batch",
    batchName: (n: number) => `Batch ${n}`,
    afterStart: (offset: string) => `+${offset}`,
    addBatch: "Add batch",
    removeBatch: "Remove batch",
    batchSize: "Recipients",
    batchTime: "Starts at",
    overAssigned: (max: number) =>
      `Only ${max.toLocaleString()} valid ${max === 1 ? "recipient is" : "recipients are"} left for this batch.`,
    allAssigned:
      "Every batch has 1 recipient, so there is nothing left to split into a new batch.",
    atLeastOne: "A batch needs at least 1 recipient. Set to 1.",
    batchColumn: "Batch",
    keepOne: "Keep at least one batch.",
    startsAt: (time: string) => `Starts ${time}`,
    scheduleByBatches:
      "Set batches decide the start: the campaign starts with the earliest batch.",
  },

  // repeat
  repeat: {
    toggle: "Repeat this campaign",
    toggleHint: "Send it again on a schedule after the first run.",
    needsSchedule:
      'Repeat needs a scheduled start: choose "Schedule for later" in Schedule.',
    frequency: "Repeats",
    frequencies: {
      daily: "Daily",
      weekly: "Weekly",
      monthly: "Monthly",
      yearly: "Yearly",
      custom: "Custom dates",
    },
    interval: "Every",
    intervals: {
      every: "Every time",
      alternate: "Every other",
      after: "Every N",
    },
    intervalValue: "N",
    intervalUnits: {
      daily: "days",
      weekly: "weeks",
      monthly: "months",
      yearly: "years",
      custom: "",
    },
    intervalUnit: {
      daily: "day",
      weekly: "week",
      monthly: "month",
      yearly: "year",
      custom: "",
    },
    intervalLabel: (
      type: "every" | "alternate" | "after",
      one: string,
      many: string,
    ) =>
      type === "every"
        ? `Every ${one}`
        : type === "alternate"
          ? `Every other ${one}`
          : `Every N ${many}`,
    everyN: (many: string) => `Every how many ${many}`,
    dayShort: {
      monday: "M",
      tuesday: "T",
      wednesday: "W",
      thursday: "T",
      friday: "F",
      saturday: "S",
      sunday: "S",
    },
    dayAbbr: {
      monday: "Mon",
      tuesday: "Tue",
      wednesday: "Wed",
      thursday: "Thu",
      friday: "Fri",
      saturday: "Sat",
      sunday: "Sun",
    },
    monthShort: {
      jan: "Jan",
      feb: "Feb",
      mar: "Mar",
      apr: "Apr",
      may: "May",
      jun: "Jun",
      jul: "Jul",
      aug: "Aug",
      sep: "Sep",
      oct: "Oct",
      nov: "Nov",
      dec: "Dec",
    },
    dateTitle: (d: number) => `Day ${d} of the month`,
    // One-line summary under the fields, e.g. "Every other week on Mon, Wed · ends after 3 times".
    summary: {
      every: (n: number, one: string, many: string) =>
        n <= 1
          ? `Every ${one}`
          : n === 2
            ? `Every other ${one}`
            : `Every ${n} ${many}`,
      on: (list: string) => ` on ${list}`,
      onDates: (list: string) => ` on the ${list}`,
      inMonths: (list: string) => ` in ${list}`,
      custom: (n: number) => `On ${n} chosen ${n === 1 ? "date" : "dates"}`,
      never: " · never ends",
      after: (n: number) => ` · ends after ${n} ${n === 1 ? "time" : "times"}`,
      on_: (date: string) => ` · ends on ${date}`,
      incomplete: "Finish the choices above to see the repeat plan.",
    },
    endsAfter: "Number of times",
    selected: (n: number) => `${n} selected`,
    clear: "Clear",
    clearLabel: (what: string) => `Clear ${what.toLowerCase()}`,
    days: "Days of the week",
    daysPlaceholder: "Select days",
    dayNames: {
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
      saturday: "Saturday",
      sunday: "Sunday",
    },
    dates: "Dates of the month",
    datesPlaceholder: "Select dates",
    months: "Months",
    monthsPlaceholder: "Select months",
    monthNames: {
      jan: "January",
      feb: "February",
      mar: "March",
      apr: "April",
      may: "May",
      jun: "June",
      jul: "July",
      aug: "August",
      sep: "September",
      oct: "October",
      nov: "November",
      dec: "December",
    },
    specific: "Dates and times",
    addDate: "Add date",
    removeDate: "Remove date",
    ends: "Ends",
    endOptions: { never: "Never", after: "After", on: "On a date" },
    occurrences: "Times",
    endDate: "Ends on",
  },

  // schedule
  sendNow: "Send immediately",
  sendLater: "Schedule for later",
  scheduleAt: "Send at",
  schedule: {
    nowHint: "Starts as soon as you launch it.",
    laterHint: "Starts at the date and time you pick.",
    quick: "Quick picks",
    inHour: "In 1 hour",
    tomorrow: "Tomorrow 9:00",
    nextMonday: "Next Monday 9:00",
    summaryNow: "Starts right after you launch",
    summaryAt: (when: string, inTime: string) =>
      `Starts ${when} · in ${inTime}`,
    summaryPick: "Pick a date and time to see when it starts.",
    summaryPast: "That time has passed: pick a time in the future.",
  },

  // included files (strip + summary)
  includedFiles: "Included files",
  summary: {
    files: "Total files",
    recipients: "Total recipients",
    valid: "Valid recipients",
    filesChip: (count: number) => `${count} ${count === 1 ? "file" : "files"}`,
    recipientsChip: (count: number | null) =>
      `${count === null ? "—" : count.toLocaleString()} recipients`,
    validChip: (count: number | null) =>
      `${count === null ? "—" : count.toLocaleString()} valid`,
    invalidChip: (count: number) => `${count.toLocaleString()} excluded`,
    invalid: "Numbers left out (invalid or duplicate)",
  },
  fileCounts: (total: number | null, valid: number | null) =>
    total === null
      ? "Counting…"
      : `${total.toLocaleString()} total · ${(valid ?? 0).toLocaleString()} valid`,
  fileSize: (bytes: number) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`,
  fileTypes: { csv: "CSV", xlsx: "XLS", txt: "TXT", other: "FILE" },
  isPrimary: "Primary file",
  setPrimary: "Make this the primary file",
  preview: "Preview file",
  recipientColumnPlaceholder: "Recipient column",
  recipientColumnLabel: "Recipient column: the column with the phone numbers",
  mapColumns: "Map columns",
  mapTitle: (primary: string) => `Match this file's columns to ${primary}`,
  mapCount: (mapped: number, total: number) => `${mapped}/${total}`,
  uploadMore: "Upload more files",
  failedHint: "Upload failed. Remove the file and try again.",
  primaryLabel: "Primary",
  recipientAutoMapped:
    "Recipient columns are matched automatically (from each file's recipient column).",
  duplicateFile: (name: string) =>
    `"${name}" is already uploaded. Rename the file to upload it again.`,

  // preview modal
  previewModal: {
    title: "Recipient preview",
    total: "Total:",
    recipients: (count: number) => `${count.toLocaleString()} recipients`,
    noRows: "No preview available for this file.",
    close: "Close",
  },

  // footer
  cancel: "Cancel",
  saveDraft: "Save draft",
  launch: "Launch",
  saving: "Saving…",
  launchTitle: "Launch campaign?",
  launchMessage: (title: string) => `"${title}" will start sending right away.`,
  confirmLaunch: "Launch",
  // Test campaign (warcs CampaignTestModal)
  test: {
    button: "Test",
    needs: "Check the name, finish Sender details and choose a template first.",
    title: "Test campaign",
    titleInfo:
      "Send this campaign to a few numbers first. It is saved before the test is sent.",
    numbers: "Test numbers",
    numbersInfo: (max: number) =>
      `Up to ${max} numbers, with the country code (e.g. 919876543210). Type one and press Add or Enter.`,
    numberPlaceholder: "e.g. 919876543210",
    add: "Add",
    addLabel: "Add test number",
    count: (n: number, max: number) => `${n} / ${max}`,
    noNumbers: "No numbers yet.",
    values: "Variable values",
    valuesInfo:
      "Values used for this test only. Fixed text from Variable mapping is filled in.",
    valuePlaceholder: (name: string) => `Value for ${name}`,
    noVariables: "This template has no variables.",
    send: "Send test",
    sent: "Test campaign sent.",
    failed: "Could not send the test campaign.",
    addIssues: {
      empty: "Type a number to add.",
      invalid: "Use 8–15 digits with the country code (e.g. 919876543210).",
      duplicate: "That number is already added.",
      max: (max: number) => `You can test with up to ${max} numbers.`,
    },
    issues: {
      numbersRequired: "Add at least one test number.",
      valueRequired: (name: string) => `Enter a value for ${name}.`,
    },
  },

  // Scheduled start: the same action, worded as scheduling.
  scheduleAction: "Schedule",
  scheduleTitle: "Schedule campaign?",
  scheduleMessage: (title: string) =>
    `"${title}" will start sending at the scheduled time.`,
  draftNeedsName: "Enter a free campaign name to save a draft.",
  fixErrorsAt: (section: string) =>
    `Please fix the highlighted fields in ${section}.`,
  /** The one problem shown on Launch / Schedule: "Batching: Every batch must start after now…". */
  issueToast: (section: string, message: string) => `${section}: ${message}`,
  detailsSection: "Campaign details",

  // toasts
  saved: "Campaign saved as draft.",
  launched: "Campaign launched.",
  saveFailed: "Could not save the campaign.",
  launchFailed: "The campaign was saved but could not be started.",
  nameCheckFailed: "Could not check the name. Try again.",
  uploadError: (name: string) => `Could not upload ${name}.`,
  removeFailed: "Could not remove the file.",
  primaryFailed: "Could not change the primary file.",
  processFailed: "Could not process the files.",
  groupsCountFailed: "Could not count the contacts of the chosen groups.",
  processed: "Files processed.",
} as const;

export const CAMPAIGN_VALIDATION_TEXT = {
  nameRequired: "Campaign name is required.",
  nameShort: "Campaign name must be at least 3 characters.",
  nameTaken: "This campaign name already exists.",
  nameUnchecked: "Press Check to confirm the campaign title is free.",
  channelRequired: "Choose a channel.",
  wabaRequired: "Select a WABA.",
  phoneRequired: "Select at least one phone number.",
  profileRequired: "Select a sender profile.",
  messageTypeRequired: "Select a message type.",
  templateRequired: "Choose a template.",
  filesRequired: "Upload at least one recipient file.",
  pasteRequired: "Paste the numbers and add them.",
  groupsRequired: "Choose at least one phonebook group.",
  excludeFilesRequired: "Upload an exclude file, or untick Exclude numbers.",
  filesBusy: "Wait for the uploads to finish, or remove the failed ones.",
  recipientColumnRequired: (file: string) =>
    `Pick the recipient column of ${file}.`,
  processRequired: "Waiting for the files to be processed.",
  noValidNumbers: "The files have no valid numbers.",
  noContacts: "The chosen groups have no contacts.",
  variableRequired: (name: string) => `Fill the variable {{${name}}}.`,
  variableBadUrl: (name: string) =>
    `{{${name}}} needs a link starting with http:// or https://.`,
  settings: {
    domain: "Choose a domain for short links.",
    variables: "Choose the variables whose links are shortened.",
    expiryAmount: "Enter how long the message stays valid.",
    expiryTooLong: "Expiry can't be more than 15 days.",
    expiryUntil: "Pick when the message expires.",
    expiryPast: "The expiry time must be after the campaign starts.",
  },
  batching: {
    splitValue:
      "Choose between 2 and 10 batches, no more than the valid recipients.",
    interval: "Enter the gap between batches.",
    intervalTooLong: "The gap can be at most 29 days 23 hours 59 minutes.",
    manualEmpty: "Add at least one batch.",
    manualSum: (total: number) =>
      `Batch sizes must add up to ${total.toLocaleString()} recipients.`,
    manualZero: "Every batch needs at least 1 recipient.",
    manualTooMany: (max: number) => `You can have at most ${max} batches.`,
    manualTime: "Pick a start time for every batch.",
    manualPast: "Every batch must start after now: move the batch times later.",
    manualOrder: "Batches must start in order (each after the one before).",
  },
  repeat: {
    days: "Pick the days of the week.",
    dates: "Pick the dates of the month.",
    months: "Pick the months.",
    specific: "Add the dates and times to repeat on.",
    specificPast: "Custom dates must be after the campaign starts.",
    interval: "Enter a repeat interval of 2 or more.",
    occurrences: "Enter how many times it repeats.",
    endDate: "Pick the date the repeat ends.",
    endTooSoon:
      "The repeat must end at least 24 hours after the campaign starts.",
  },
  scheduleRequired: "Pick the date and time to send.",
  schedulePast: "Pick a time in the future.",
} as const;

// Campaign report page (/campaign/:id/report): warcs CampaignReportPage numbers.
export const CAMPAIGN_REPORT_TEXT = {
  back: "Back to campaigns",
  subtitle: (template: string, when: string, batches: number) =>
    [
      template && `Template: ${template}`,
      when,
      batches ? `${batches} batches` : "",
    ]
      .filter(Boolean)
      .join(" · "),
  delivery: "Delivery",
  engagement: "Engagement",
  funnel: "Delivery funnel",
  stats: {
    received: "Received",
    submitted: "Submitted",
    delivered: "Delivered",
    read: "Read",
    failed: "Failed",
    awaited: "Awaited",
    buttonClicks: "Button clicks",
    urlClicks: "URL clicks",
  },
  ofReceived: (pct: string) => `${pct} of received`,
  ofSubmitted: (pct: string) => `${pct} of submitted`,
  ofDelivered: (pct: string) => `${pct} of delivered`,
  uniqueClicks: (n: string) => `${n} unique`,
  links: "Links",
  buttons: "Buttons",
  batches: "Batches",
  totalClicks: "clicks",
  ofClicks: "of clicks",
  uniquePeople: "unique people",
  repeatClicks: "repeat clicks",
  submittedWord: "submitted",
  readCaption: "read",
  deliveredCaption: "delivered",
  waiting: "Waiting",
  bestBatch: "Best read rate",
  batchRing: (name: string, pct: string) => `${name}: ${pct} read`,
  /** Under a focused % in a ring: what it is a share of. */
  shareOf: {
    received: "of received",
    submitted: "of submitted",
    delivered: "of delivered",
  },
  legend: "Batch parts",
  segments: {
    read: "Read",
    unread: "Unread",
    failed: "Failed",
    awaited: "Awaited",
  },
  scrollBack: "Earlier batches",
  scrollNext: "Later batches",
  overview: "Jump to a batch",
  overviewItem: (name: string, pct: string) => `${name} · ${pct} read`,
  showAllBatches: (n: number) => `Show all ${n} batches`,
  showFewerBatches: "Show fewer",
  empty: {
    batches: "No batches yet.",
    urls: "No link clicks yet.",
    buttons: "No button clicks yet.",
  },
  notFound: "This campaign could not be found.",
  loadFailed: "Could not load the report.",
  retry: "Try again",
  noReport: "This campaign has not sent anything yet, so there is no report.",
  live: {
    on: (ago: string) => `Live · updated ${ago}`,
    idle: "Final numbers",
    failed: (ago: string) => `Refresh failed · last update ${ago}`,
    tooltip: "Refreshes by itself while the campaign is running.",
  },
} as const;
