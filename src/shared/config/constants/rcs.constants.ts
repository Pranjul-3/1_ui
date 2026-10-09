// All text for the RCS template list, editor and preview.

export const RCS_TEMPLATE_TYPE_LABELS = {
  text_message: "Text Message",
  rich_card: "Rich Card Stand Alone",
  carousel: "Rich Card Carousel",
} as const;

export const RCS_STATUS_LABELS = {
  Approved: "Approved",
  Pending: "Pending",
  Rejected: "Rejected",
} as const;

export const RCS_SUGGESTION_TYPE_LABELS = {
  reply: "Reply",
  dialer_action: "Dialer Action",
  url_action: "URL Action",
  url_button_with_tracking: "Dynamic Link Tracking",
  view_location_latlong: "View Location (Lat/Long)",
  view_location_query: "View Location (Query)",
  share_location: "Share Location",
  calendar_event: "Calendar Event",
} as const;

export const RCS_URL_APPLICATION_LABELS = {
  BROWSER: "Browser",
  "Webview-Full": "Webview-Full",
  "Webview-Tall": "Webview-Tall",
  "Webview-Half": "Webview-Half",
} as const;

export const RCS_OPTION_LABELS = {
  orientation: { VERTICAL: "Vertical", HORIZONTAL: "Horizontal" },
  alignment: { LEFT: "Left", RIGHT: "Right" },
  height: { SHORT_HEIGHT: "Short", MEDIUM_HEIGHT: "Medium" },
  width: { SMALL_WIDTH: "Small", MEDIUM_WIDTH: "Medium" },
} as const;

export const RCS_LIST_TEXT = {
  title: "RCS Templates",
  subtitle:
    "Create and manage RCS templates for a sender profile and message type.",
  create: "Create template",
  senderProfile: "Sender profile",
  messageType: "Message type",
  selectProfileFirst:
    "Select a sender profile and message type to see templates.",
  noProfiles: "No sender profile",
  createNeedsProfile: "Add an RCS sender profile first to create templates.",
  empty: "No templates found.",
  downloadFileName: "rcs_templates",
  columns: {
    name: "Template Name",
    type: "Type",
    status: "Status",
    updatedOn: "Updated On",
    actions: "Actions",
  },
  edit: "Edit",
  delete: "Delete",
  deleteTitle: "Delete template?",
  deleteMessage: (name: string) => `“${name}” will be deleted permanently.`,
  deleteWarning: "This action cannot be undone.",
  deleted: (name: string) => `Template “${name}” deleted.`,
  deleteFailed: "Could not delete the template. Please try again.",
  rejectionReason: (reason: string) => `Reason: ${reason}`,
} as const;

export const RCS_EDITOR_TEXT = {
  senderLoadFailed: "Could not load the sender profiles.",
  createTitle: "Create RCS template",
  editTitle: "Edit RCS template",
  back: "Back to templates",
  sections: {
    sender: "Sender",
    template: "Template",
    layout: "Card layout",
    content: "Content",
    suggestions: "Suggestions",
    preview: "Live preview",
  },
  layoutSubtitle: "Choose how the card looks in the message.",
  spec: {
    ratio: "Media ratio",
    size: "Recommended size",
    image: "Image",
    video: "Video",
    pdf: "PDF",
    thumbnail: "Video thumbnail",
    maxSize: "Max size",
    upTo: (size: string) => `up to ${size}`,
    kb: (kb: number) => `${kb}KB`,
  },
  removeCardAria: (n: number) => `Remove card ${n}`,
  senderProfile: "Sender profile",
  senderLocked: "The sender can’t be changed while editing a template.",
  selectProfileFirst: "Select a sender profile first.",
  typeLocked: "The template type can’t be changed while editing a template.",
  messageType: "Message type",
  selectPlaceholder: "Select",
  templateName: "Template Name/Code",
  templateNamePlaceholder: "e.g. account_update",
  templateNameInfo:
    "Only letters, numbers and underscores. No spaces or special characters.",
  templateType: "Template type",
  orientation: "Card orientation",
  alignment: "Media alignment",
  height: "Media height",
  width: "Card width",
  messageContent: "Message Content",
  cardTitle: "Card Title",
  cardDescription: "Card Description",
  media: "Media",
  thumbnail: "Thumbnail Image",
  thumbnailHelp:
    "Shown before the video plays. Generated automatically from the video; you can replace it.",
  addVariable: "Add variable",
  mediaSource: {
    label: "Media source",
    options: {
      upload: "Upload",
      url: "Upload from URL",
      variable: "Variable Media URL",
    },
    urlLabel: "Media URL",
    urlPlaceholder: "Enter URL (e.g., https://example.com/image.jpg)",
    urlHelp:
      "Paste a public link to an image, video or PDF. Images are checked for the required ratio when the server allows it.",
    variableLabel: "Variable media URL",
    variablePlaceholder: "example.com/media/[custom_param]",
    variableHelp:
      "The link is completed per recipient when the message is sent. Add at least one variable after the domain.",
    httpsPrefix: "https://",
    use: "Use URL",
  },
  limitReached: "Character limit reached",
  variableHelp: (max: number) =>
    `Variables like [name] are filled per message (max ${max}). Each variable counts as 10 characters.`,
  remove: "Remove",
  replace: "Replace",
  card: (n: number) => `Card ${n}`,
  addCard: "Add card",
  removeCard: "Remove card",
  maxCards: (max: number) => `Maximum ${max} cards reached`,
  addSuggestion: "Add suggestion",
  maxSuggestions: (max: number) => `Up to ${max} suggestions`,
  suggestionsSubtitle: (max: number) =>
    `Tappable replies and actions shown with the message (up to ${max}).`,
  suggestionsForCard: "Suggestions for card",
  expandCards: "Show all cards",
  collapseCards: "Collapse cards",
  suggestion: (n: number) => `Suggestion ${n}`,
  noSuggestions:
    "No suggestions yet. Suggestions appear as tappable chips or buttons.",
  suggestionType: "Action type",
  displayText: "Display Text",
  postback: "Postback",
  url: "URL",
  openIn: "Open in",
  domain: "Domain",
  variableName: "Variable Name",
  sampleUrl: "Sample URL",
  sampleUrlHint: "Select domain and enter variable name to see sample URL",
  phoneToDial: "Phone number to dial",
  queryPlaceholder: "e.g., Bangalore",
  timeZone: "Time Zone (Optional)",
  timeZonePlaceholder: "e.g., Asia/Kolkata",
  latitude: "Latitude",
  longitude: "Longitude",
  label: "Label",
  query: "Query",
  startTime: "Start Time",
  endTime: "End Time",
  eventTitle: "Title",
  eventDescription: "Description",
  cancel: "Cancel",
  submit: "Submit For Approval",
  update: "Confirm Edit",
  submitting: "Submitting...",
  confirmSubmitTitle: "Submit template for approval?",
  confirmSubmitMessage:
    "The template will be sent to the provider for approval.",
  confirmEditTitle: "Save changes?",
  confirmEditMessage: "The updated template will be sent for approval again.",
  created: "Template created successfully!",
  updated: "Template updated successfully!",
  submitFailed: "Could not save the template. Please try again.",
  fixErrorsAt: (section: string, card?: number) =>
    `Please fix the highlighted fields in ${section}${card ? ` · Card ${card}` : ""}.`,
  errorSections: {
    sender: "Sender",
    template: "Template",
    content: "Content",
    suggestions: "Suggestions",
  },
  loading: "Loading template…",
  noProviderForSelection:
    "No active provider is configured for this sender profile and message type.",
  cropTitle: (ratio: string) => `Crop image · ${ratio}`,
  thumbnailCropTitle: (ratio: string) => `Crop thumbnail · ${ratio}`,
  generatingThumbnail: "Generating thumbnail…",
  layoutChanged: (what: "orientation" | "height" | "width") =>
    `Since you have changed the ${what}, please check whether your image meets the desired aspect ratio.`,
} as const;

/** Validation messages — identical to warcs-ui. */
export const RCS_VALIDATION_TEXT = {
  mediaUrlRequired: "Please enter a URL",
  mediaUrlInvalid: "Please enter a valid URL",
  variableUrlNoScheme:
    "Please remove http:// or https:// from the field. It's added automatically.",
  variableUrlNeedsVariable:
    "Please include at least one variable in the URL (e.g., [customer_id]).",
  variableUrlVariableInDomain:
    "Place variables after the base path, e.g., example.com/path/[param]. Variables cannot be part of the domain.",
  templateNameRequired: "Template Name/Code is required.",
  templateNameInvalid:
    "Template Name/Code must only contain alphanumeric characters and underscores. Spaces or special characters are not allowed.",
  templateTypeRequired: "Template Type is required.",
  senderProfileRequired: "Sender profile is required.",
  messageTypeRequired: "Message type is required.",
  providerRequired: "Provider is required.",
  mediaRequired: "Media (Image/Video/PDF) is required.",
  cardMediaRequired: (n: number) =>
    `Media (Image/Video/PDF) is required for Card ${n}.`,
  atLeastOneCard: "At least one card is required.",
  messageContentRequired: "Message Content is required.",
  displayTextRequired: "Display Text is required.",
  displayTextTooLong: "Display Text must be 25 characters or less.",
  postbackRequired: "Postback is required.",
  postbackTooLong: "Postback must be 120 characters or less.",
  urlRequired: "URL is required for URL Action.",
  urlScheme: "URL must start with http:// or https://",
  urlInvalid: "Please enter a valid URL or a single variable in [name] format.",
  urlTooLong: "URL must be 2048 characters or less.",
  domainRequired: "Domain is required for Dynamic Link Tracking.",
  variableNameRequired: "Variable Name is required for Dynamic Link Tracking.",
  sampleUrlFailed: "Sample URL could not be generated.",
  dialValueRequired: "Dial value is required for Dialer Action.",
  phoneAlphabets: "Alphabets are not allowed in the phone number.",
  phoneTooLong:
    "Phone number must not exceed 15 digits total (including country code).",
  phoneCountryCodeStart:
    "Phone number must start with a country code (e.g. +91, +1, +44).",
  phoneCountryCodeInvalid:
    "Phone number must include a valid country code (e.g. +91, +1, +44).",
  ussdAlphabets: "Alphabets are not allowed in USSD values.",
  ussdStart: "USSD code must start with '*'.",
  ussdEnd: "USSD code must end with '#'.",
  ussdEmpty: "USSD code cannot be empty (e.g. *# is not valid).",
  shortCodeAlphabets: "Alphabets are not allowed in short codes.",
  shortCodeSpecial: "Special characters are not allowed in short codes.",
  shortCodeTooLong: "Short code must be 6 digits or less.",
  tollFreeAlphabets: "Alphabets are not allowed in toll-free numbers.",
  tollFreeChars: "Only digits and hyphens are allowed in toll-free numbers.",
  tollFreeHyphenEdge: "Toll-free number must not start or end with a hyphen.",
  latitudeRequired: "Latitude is required for Location (Lat/Long).",
  latitudeRange: "Latitude must be between -90 and 90.",
  longitudeRequired: "Longitude is required for Location (Lat/Long).",
  longitudeRange: "Longitude must be between -180 and 180.",
  labelRequired: "Label is required for Location (Lat/Long).",
  queryRequired: "Query is required for Location (Query).",
  queryTooLong: "Query must be 1024 characters or less.",
  startTimeRequired: "Start Time is required for Calendar Event.",
  startTimeFormat: "Start Time must be in format: yyyy-MM-dd HH:mm:ss",
  endTimeRequired: "End Time is required for Calendar Event.",
  endTimeFormat: "End Time must be in format: yyyy-MM-dd HH:mm:ss",
  monthRange: "Month must be between 1 and 12.",
  dayRange: (max: number) =>
    `Day must be between 1 and ${max} for the given month.`,
  endAfterStart: "End Time must be after Start Time.",
  startTimeInPast:
    "Start Time is in the past. Please pick a time after the current time.",
  endTimeInPast:
    "End Time is in the past. Please pick a time after the current time.",
  eventTitleRequired: "Title is required for Calendar Event.",
  eventTitleTooLong: "Title must be 2048 characters or less.",
  eventDescriptionRequired: "Description is required for Calendar Event.",
  eventDescriptionTooLong: "Description must be 2048 characters or less.",
  // Media checks (same wording as warcs upload / cropper)
  formatNotAllowed: (name: string) => `${name}: file type not allowed.`,
  mediaTooLarge: (kind: string, size: string, max: string, name: string) =>
    `${kind} exceeds limit (${size} > ${max}). File: ${name}`,
  thumbnailImageOnly: "Only image files are allowed for thumbnail.",
  thumbnailTooLarge: (sizeKb: number, maxKb: number) =>
    `Thumbnail exceeds recommended maximum (${sizeKb}KB > ${maxKb}KB)`,
  mediaKinds: { image: "Image", video: "Video", pdf: "PDF", audio: "Audio" },
} as const;

export const RCS_PREVIEW_TEXT = {
  homeScreen: "Home",
  lockScreen: "Lock",
  screen: "Preview screen",
  messagesApp: "Messages",
  now: "now",
  rcsMessage: "RCS message",
  businessVerified: "Verified business",
  emptyMessage: "Your message will appear here",
  untitled: "Sender",
  pdf: "PDF document",
  audio: "Audio",
  video: "Video",
  today: "Today",
} as const;

/** Dev-console log labels for this API (shared/lib/logger, dev only). */
export const API_LOG_TEXT = {
  request: (operation: string) => `[RCS template] ${operation} request JSON`,
  files: (operation: string) => `[RCS template] ${operation} multimedia_files`,
  response: (operation: string) => `[RCS template] ${operation} response JSON`,
} as const;
