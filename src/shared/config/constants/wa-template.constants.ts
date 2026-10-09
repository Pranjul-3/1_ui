// WhatsApp template text (list, setup, editor, preview, validation). Same wording as warcs-ui.

/** Meta template languages (value = Meta language code). */
export const WA_LANGUAGE_OPTIONS = [
  { value: "af", label: "Afrikaans" },
  { value: "sq", label: "Albanian" },
  { value: "ar", label: "Arabic" },
  { value: "ar_EG", label: "Arabic (EGY)" },
  { value: "ar_AE", label: "Arabic (UAE)" },
  { value: "ar_LB", label: "Arabic (LBN)" },
  { value: "ar_MA", label: "Arabic (MAR)" },
  { value: "ar_QA", label: "Arabic (QAT)" },
  { value: "az", label: "Azerbaijani" },
  { value: "be_BY", label: "Belarusian" },
  { value: "bn", label: "Bengali" },
  { value: "bn_IN", label: "Bengali (IND)" },
  { value: "bg", label: "Bulgarian" },
  { value: "ca", label: "Catalan" },
  { value: "zh_CN", label: "Chinese (CHN)" },
  { value: "zh_HK", label: "Chinese (HKG)" },
  { value: "zh_TW", label: "Chinese (TAI)" },
  { value: "hr", label: "Croatian" },
  { value: "cs", label: "Czech" },
  { value: "da", label: "Danish" },
  { value: "prs_AF", label: "Dari" },
  { value: "nl", label: "Dutch" },
  { value: "nl_BE", label: "Dutch (BEL)" },
  { value: "en", label: "English" },
  { value: "en_GB", label: "English (UK)" },
  { value: "en_US", label: "English (US)" },
  { value: "en_AE", label: "English (UAE)" },
  { value: "en_AU", label: "English (AUS)" },
  { value: "en_CA", label: "English (CAN)" },
  { value: "en_GH", label: "English (GHA)" },
  { value: "en_IE", label: "English (IRL)" },
  { value: "en_IN", label: "English (IND)" },
  { value: "en_JM", label: "English (JAM)" },
  { value: "en_MY", label: "English (MYS)" },
  { value: "en_NZ", label: "English (NZL)" },
  { value: "en_QA", label: "English (QAT)" },
  { value: "en_SG", label: "English (SGP)" },
  { value: "en_UG", label: "English (UGA)" },
  { value: "en_ZA", label: "English (ZAF)" },
  { value: "et", label: "Estonian" },
  { value: "fil", label: "Filipino" },
  { value: "fi", label: "Finnish" },
  { value: "fr", label: "French" },
  { value: "fr_BE", label: "French (BEL)" },
  { value: "fr_CA", label: "French (CAN)" },
  { value: "fr_CH", label: "French (CHE)" },
  { value: "fr_CI", label: "French (CIV)" },
  { value: "fr_MA", label: "French (MAR)" },
  { value: "ka", label: "Georgian" },
  { value: "de", label: "German" },
  { value: "de_AT", label: "German (AUT)" },
  { value: "de_CH", label: "German (CHE)" },
  { value: "el", label: "Greek" },
  { value: "gu", label: "Gujarati" },
  { value: "ha", label: "Hausa" },
  { value: "he", label: "Hebrew" },
  { value: "hi", label: "Hindi" },
  { value: "hu", label: "Hungarian" },
  { value: "id", label: "Indonesian" },
  { value: "ga", label: "Irish" },
  { value: "it", label: "Italian" },
  { value: "ja", label: "Japanese" },
  { value: "kn", label: "Kannada" },
  { value: "kk", label: "Kazakh" },
  { value: "rw_RW", label: "Kinyarwanda" },
  { value: "ko", label: "Korean" },
  { value: "ky_KG", label: "Kyrgyz (Kyrgyzstan)" },
  { value: "lo", label: "Lao" },
  { value: "lv", label: "Latvian" },
  { value: "lt", label: "Lithuanian" },
  { value: "mk", label: "Macedonian" },
  { value: "ms", label: "Malay" },
  { value: "ml", label: "Malayalam" },
  { value: "mr", label: "Marathi" },
  { value: "nb", label: "Norwegian" },
  { value: "ps_AF", label: "Pashto" },
  { value: "fa", label: "Persian" },
  { value: "pl", label: "Polish" },
  { value: "pt_BR", label: "Portuguese (BR)" },
  { value: "pt_PT", label: "Portuguese (POR)" },
  { value: "pa", label: "Punjabi" },
  { value: "ro", label: "Romanian" },
  { value: "ru", label: "Russian" },
  { value: "sr", label: "Serbian" },
  { value: "si_LK", label: "Sinhala" },
  { value: "sk", label: "Slovak" },
  { value: "sl", label: "Slovenian" },
  { value: "es", label: "Spanish" },
  { value: "es_AR", label: "Spanish (ARG)" },
  { value: "es_CL", label: "Spanish (CHL)" },
  { value: "es_CO", label: "Spanish (COL)" },
  { value: "es_CR", label: "Spanish (CRI)" },
  { value: "es_DO", label: "Spanish (DOM)" },
  { value: "es_EC", label: "Spanish (ECU)" },
  { value: "es_HN", label: "Spanish (HND)" },
  { value: "es_MX", label: "Spanish (MEX)" },
  { value: "es_PA", label: "Spanish (PAN)" },
  { value: "es_PE", label: "Spanish (PER)" },
  { value: "es_ES", label: "Spanish (SPA)" },
  { value: "es_UY", label: "Spanish (URY)" },
  { value: "sw", label: "Swahili" },
  { value: "sv", label: "Swedish" },
  { value: "ta", label: "Tamil" },
  { value: "te", label: "Telugu" },
  { value: "th", label: "Thai" },
  { value: "tr", label: "Turkish" },
  { value: "uk", label: "Ukrainian" },
  { value: "ur", label: "Urdu" },
  { value: "uz", label: "Uzbek" },
  { value: "vi", label: "Vietnamese" },
  { value: "zu", label: "Zulu" },
] as const;

export const WA_CATEGORY_LABELS = {
  MARKETING: "Marketing",
  UTILITY: "Utility",
  AUTHENTICATION: "Authentication",
} as const;

export const WA_STATUS_LABELS = {
  APPROVED: "Approved",
  ARCHIVED: "Archived",
  DISABLED: "Disabled",
  FLAGGED: "Flagged",
  IN_APPEAL: "In Appeal",
  LIMIT_EXCEEDED: "Limit Exceeded",
  LOCKED: "Locked",
  PAUSED: "Paused",
  PENDING: "Pending",
  PENDING_DELETION: "Pending Deletion",
  REJECTED: "Rejected",
  REINSTATED: "Reinstated",
} as const;

/** Template types offered per category, with the setup-page description (warcs TemplateMainPageOptions). */
export const WA_TYPE_TEXT = {
  Custom: {
    MARKETING:
      "Send promotions or announcements to increase awareness and engagement.",
    UTILITY: "Send messages about an existing order or account.",
    useFor: {
      MARKETING:
        "Welcome messages, promotions, offers, coupons, newsletters, announcements",
      UTILITY:
        "Order confirmations, account update, receipts, appointment reminders, billing",
    },
    customize: "Header, body, footer, button",
  },
  Catalog: {
    MARKETING:
      "Send messages about your entire catalog or multiple products from it.",
    useFor: {
      MARKETING:
        "Product/service discovery, sales, offers, targeted marketing, personalised shopping",
    },
    customize: "Catalog, body",
  },
  Flows: {
    MARKETING:
      "Send a form to capture customer interests, appointment requests, or run surveys.",
    UTILITY:
      "Send a form to collect feedback, send reminders or manage orders.",
    useFor: {
      MARKETING: "Sign ups, promotions, surveys, appointments",
      UTILITY: "Customer support, surveys",
    },
    customize: "Form, body, button",
  },
  "Order Details": {
    MARKETING: "Send messages through which customers can pay you.",
    UTILITY: "Send messages through which customers can pay you.",
    useFor: {
      MARKETING: "Cart abandonment",
      UTILITY:
        "Payment/invoice reminders, billing information, product availability, cart abandonment",
    },
    customize: "Header, body, footer",
  },
  "Order Status": {
    UTILITY:
      "Send messages to tell customers about the progress of their orders.",
    useFor: { UTILITY: "Order confirmation, order status, delivery status" },
    customize: "Body, footer",
  },
  "Limited-Time Offer": {
    MARKETING:
      "Send time-bound offers with expiration dates and countdown timers to drive urgency.",
    useFor: {
      MARKETING:
        "Time-bound promotions, flash sales, exclusive offers, seasonal discounts",
    },
    customize: "Header, limited-time offer, body, buttons",
  },
  Carousel: {
    MARKETING:
      "Send up to 10 media cards in a horizontally scrollable view with images/videos and buttons.",
    useFor: {
      MARKETING:
        "Showcase multiple products or services in a scrollable carousel format",
    },
    customize: "Header, media cards, body, buttons",
  },
  "One-time Passcode": {
    AUTHENTICATION: "Send codes to verify a transaction or login.",
    useFor: {
      AUTHENTICATION:
        "One-time password, account recovery code, account verification, integrity challenges",
    },
    customize: "Code delivery method",
  },
} as const;

export const WA_LIST_TEXT = {
  title: "WhatsApp Templates",
  subtitle:
    "Create and manage WhatsApp message templates for your WhatsApp Business Account.",
  create: "Create template",
  waba: "WhatsApp Business Account",
  wabaPlaceholder: "Select WABA",
  wabaOption: (name: string, id: string) => `${name} (${id})`,
  noWabas:
    "No WhatsApp Business Account is connected yet. Connect one from Embedded SignUp.",
  selectWabaFirst: "Select a WhatsApp Business Account to see its templates.",
  // Sync with Meta (warcs templates/sync/{wabaId})
  sync: "Sync",
  syncNeedsWaba: "Select a WhatsApp Business Account to sync its templates.",
  synced: (count: number | undefined) =>
    count === undefined
      ? "Templates synced with Meta."
      : `Synced ${count} ${count === 1 ? "template" : "templates"} from Meta.`,
  syncTemplateError: (id: string, error: string) => `Template ${id}: ${error}`,
  syncFailed: "Could not sync templates with Meta.",
  empty: "No templates found.",
  downloadFileName: "whatsapp_templates",
  columns: {
    name: "Template Name",
    language: "Language",
    category: "Category",
    quality: "Quality Rating",
    status: "Status",
    updatedOn: "Last Updated",
    actions: "Actions",
  },
  filterPlaceholders: {
    name: "Search template name...",
    language: "Select language",
    category: "Select category",
    quality: "Search quality rating...",
    status: "Select status",
  },
  noValue: "-",
  rejectionReason: (reason: string) => `Reason: ${reason}`,
  deleteTitle: "Delete Template?",
  deleteMessage:
    "This Template will be deleted from the system and cannot be recovered.",
  deleteAcknowledge:
    "Yes, I understand the changes will be permanently discarded.",
  confirmDelete: "Confirm Delete",
  deleted: "Template deleted successfully",
  deleteFailed: (message: string) => `Error deleting template: ${message}`,
  deleteBlockedByCampaigns: (count: number) =>
    `Cannot delete template: It is being used in ${count} active campaign${count > 1 ? "s" : ""}. Please stop or delete the campaigns first.`,
  deleteFailedGeneric: "Failed to delete template",
} as const;

export const WA_EDITOR_TEXT = {
  createTitle: "Create WhatsApp template",
  editTitle: "Edit WhatsApp template",
  back: "Back to templates",
  loading: "Loading template…",
  steps: {
    setup: "Set up template",
    edit: "Edit template",
    submit: "Submit for review",
  },
  next: "Next",
  previous: "Previous",
  cancel: "Cancel",
  submit: "Submit for review",
  update: "Update template",
  setup: {
    title: "Set up your template",
    subtitle:
      "Choose the category that best describes your message template. Then, select the type of message you want to send.",
    category: "Category",
    type: "Type",
    waba: "WhatsApp Business Account",
    comingSoon: "Coming soon",
    comingSoonReason:
      "This template type will be available in the next update.",
    previewTitle: "Template preview",
    useFor: "Use this template for",
    customize: "You can customize",
  },
  card: { yourTemplateName: "your_template_name" },
  sections: {
    template: "Template name and language",
    content: "Content",
    contentSubtitle: "Add a header, body and footer for your template.",
    buttons: "Buttons",
    buttonsOptional: "Optional",
    buttonsSubtitle:
      "Create buttons that let customers respond to your message or take action. You can add up to 10 buttons. If you add more than 3 buttons, they will appear in a list.",
    buttonsLto:
      "Both Copy Offer Code and Visit Website buttons are required for Limited-Time Offer templates.",
    lto: "Limited-time offer",
    ltoSubtitle:
      "Add an offer text that shows above the message. Customers see a countdown when the offer has an expiration.",
    codeDelivery: "Code delivery setup",
    codeDeliverySubtitle:
      "Choose how customers send the code from WhatsApp to your app. Edits to this section won't require review or count towards edit limits.",
    authContent: "Content",
    authContentSubtitle:
      "Content for authentication message templates can't be edited. You can add additional content from the options below.",
    otpButtons: "Buttons",
    otpButtonsSubtitle:
      "You can customize the button text for both autofill and copy code. Even when zero-tap is turned on, buttons are still needed for the backup code delivery method.",
    ttl: "Message validity period",
    ttlSubtitle:
      "It's recommended to set a custom validity period that your message must be delivered by before it expires. If a message is not delivered within this timeframe, you will not be charged and your customer will not see the message.",
    orderDetails: "Button",
    orderDetailsSubtitle:
      "Order details templates use a fixed button so customers can review and pay.",
  },
  name: "Name your template",
  namePlaceholder: "Enter a template name",
  nameHint:
    "Only letters, numbers, and underscores are allowed. No spaces or special characters.",
  nameLocked: "The template name can't be changed while editing.",
  language: "Select language",
  languagePlaceholder: "Select language",
  variableType: "Variable type",
  variableTypeInfo:
    "Number: {{1}}, {{2}} … Name: {{first_name}}. Named variables must be letters, numbers or underscores.",
  variableOptions: { POSITIONAL: "Number", NAMED: "Name" },
  header: "Header",
  optional: "Optional",
  withOptional: (label: string) => `${label} (Optional)`,
  headerFormats: {
    NONE: "None",
    TEXT: "Text",
    IMAGE: "Image",
    VIDEO: "Video",
    GIF: "GIF",
    DOCUMENT: "Document",
    LOCATION: "Location",
  },
  headerTextPlaceholder: "Enter text",
  headerVariablesHint:
    "To help us review your content, provide examples of the variables in the header.",
  locationHint: "The customer's location is set when the message is sent.",
  body: "Body",
  bodyPlaceholder: "Write at least 10 characters (recommended)",
  bodyVariablesHint:
    "To help us review your message template, please add an example for each variable in your body text.",
  exampleFor: (variable: string) => `Enter content for ${variable}`,
  footer: "Footer",
  footerPlaceholder: "Enter text",
  addVariable: "Add variable",
  format: {
    bold: "Bold",
    italic: "Italic",
    strikethrough: "Strikethrough",
    monospace: "Monospace",
  },
  media: {
    upload: (kind: string) => `Upload ${kind}`,
    uploading: "Uploading…",
    uploaded: "Uploaded",
    replace: "Replace",
    remove: "Remove",
    maxSize: (mb: string) => `Maximum file size: ${mb}MB`,
    kinds: {
      IMAGE: "image",
      VIDEO: "video",
      GIF: "GIF (MP4)",
      DOCUMENT: "document",
    },
    accepts: { IMAGE: "JPG or PNG", VIDEO: "MP4", GIF: "MP4", DOCUMENT: "PDF" },
    needsWaba: "Select a WhatsApp Business Account before uploading media.",
  },
  addButton: "Add button",
  addButtonMax: "You can add up to 10 buttons.",
  addButtonContactInfo:
    "Share Contact Info can't be combined with other buttons.",
  quickReplies: "Quick reply",
  callToAction: "Call to action",
  buttonOptions: {
    QUICK_REPLY: "Custom",
    URL: "Visit website",
    PHONE_NUMBER: "Call phone number",
    FLOW: "Complete Flow",
    COPY_CODE: "Copy offer code",
    SHARE_CONTACT_INFO: "Share Contact Info",
  },
  buttonOptionNotes: {
    URL: "2 buttons maximum",
    PHONE_NUMBER: "1 button maximum",
    FLOW: "1 button maximum",
    COPY_CODE: "1 button maximum",
    SHARE_CONTACT_INFO: "1 button maximum",
  },
  buttonOptionDisabled: "The maximum for this button type has been reached.",
  buttonGroups: {
    quickReply: "Quick reply buttons",
    callToAction: "Call to action buttons",
  },
  defaultButtonText: {
    QUICK_REPLY: "Quick Reply",
    URL: "Visit website",
    PHONE_NUMBER: "Call phone number",
    FLOW: "View Flow",
    SHARE_CONTACT_INFO: "Share Contact Info",
    ORDER_DETAILS: "Review and Pay",
    CATALOG: "View catalog",
    MPM: "View items",
    SPM: "View",
  },
  buttonText: "Button Text",
  typeOfAction: "Type of Action",
  removeButton: "Remove button",
  urlType: "URL Type",
  urlTypes: {
    static: "Static URL",
    dynamic: "Dynamic URL",
    tracking: "Dynamic URL with Tracking",
  },
  websiteUrl: "Website URL",
  websiteUrlPlaceholder: "https://www.example.com",
  sampleUrl: "Add sample URL",
  sampleUrlPlaceholder: "https://www.example.com/value",
  sampleUrlHint:
    "Add the URL followed by a sample value, e.g. https://www.example.com/value",
  domain: "Domain",
  domainPlaceholder: "Select domain",
  domainLoading: "Loading domains...",
  noDomain: "No Domain Found",
  trackingVariable: "Variable",
  trackingSample: (url: string) => `Sample URL: ${url}`,
  phoneNumber: "Phone number",
  flowIcon: "Button Icon",
  flowIcons: {
    default: "Default",
    DOCUMENT: "Document",
    PROMOTION: "Promotion",
    REVIEW: "Review",
  },
  flowId: "Flow ID",
  flowIdPlaceholder: "Enter Flow ID",
  flowAction: "Flow Action",
  flowActions: { navigate: "Navigate Screen", data_exchange: "Data Exchange" },
  navigateScreen: "Navigate Screen",
  navigateScreenPlaceholder: "Enter screen name",
  copyCode: "Copy Code",
  copyCodePlaceholder: "Enter code to copy (e.g., 250FF)",
  copyCodeLtoPlaceholder: "SAVE25",
  orderDetailsButton: "Review and Pay",
  lockedButton: "This button can't be changed for this template type.",
  ltoLocked: "Limited-Time Offer templates always use these two buttons.",
  catalog: {
    title: "Catalog format",
    subtitle: "Choose the message format that best fits your needs.",
    formats: {
      catalog: {
        title: "Catalog message",
        text: "Include the entire catalog to give your users a comprehensive view of all your products.",
      },
      "multi-product": {
        title: "Multi-product message",
        text: "Include up to 30 products from the catalog. Useful for showcasing new collection or a specific product category. You will need to specify which products via the API.",
      },
      "single-product": {
        title: "Single-product message",
        text: "Highlight a single product from your catalog with a custom message and call-to-action.",
      },
    },
    productHeader: "Product",
    productHeaderHint:
      "Single-product messages use the product as the header. No setup needed.",
    buttonTitle: "Button",
    buttonHint:
      "Only one button is supported for this type of template. The button text is not editable.",
  },
  carousel: {
    title: "Carousel",
    subtitle:
      "Send 2 to 10 cards that customers scroll through. Every card needs the same header type and the same button types.",
    kinds: {
      media: {
        title: "Media Card Carousel",
        text: "Share media content with flexible button options",
      },
      product: {
        title: "Product Card Carousel",
        text: "Showcase products with images and purchase buttons",
      },
    },
    kindLabel: "Carousel type",
    messageBody: "Message body",
    messageBodyPlaceholder:
      "Enter your main message text (appears above carousel)",
    card: (n: number) => `Card ${n}`,
    addCard: "Add card",
    removeCard: (n: number) => `Remove card ${n}`,
    maxCards: "You can add up to 10 cards.",
    minCards: "A carousel needs at least 2 cards.",
    cardHeader: "Header",
    cardBody: "Card body",
    cardBodyPlaceholder: "Enter card text",
    cardButtons: "Buttons",
    cardButtonsHint:
      "Up to 2 buttons. All cards must use the same button types.",
    productButtonsHint:
      "One button per card: View (opens the product) or a website.",
    addCardButton: "Add button",
    cardMaxButtons: "Each card can have up to 2 buttons.",
    cardMinButtons: "Each card needs at least one button.",
    cardButtonTypes: {
      QUICK_REPLY: "Quick Reply",
      URL: "Visit website",
      PHONE_NUMBER: "Call phone number",
      SPM: "View product",
    },
    productHeader: "Product",
    productHeaderHint:
      "Product cards automatically use the product header format. No additional configuration needed.",
  },
  ltoText: "Offer Text",
  ltoTextPlaceholder: "Enter offer text",
  ltoDefaultText: "Expiring offer!",
  ltoHasExpiration: "Offer expires",
  ltoHasExpirationHint: "Show a countdown with the offer's expiration time.",
  codeDelivery: {
    "zero-tap": {
      title: "Zero-tap autofill",
      text: "This is recommended as the easiest option for your customers. Zero-tap will automatically send code without requiring your customer to tap a button. An autofill or copy code message will be sent if zero-tap and autofill aren't possible.",
    },
    "one-tap": {
      title: "One-tap autofill",
      text: "The code sends to your app when customers tap the button. A copy code message will be sent if autofill isn't possible.",
    },
    "copy-code": {
      title: "Copy code",
      text: "Basic authentication with quick setup. Your customers copy and paste the code into your app.",
    },
  },
  zeroTapTerms:
    "By selecting zero-tap, I understand that my business's use of zero-tap authentication is subject to the WhatsApp Business Terms of Service. It's my business's responsibility to ensure its customers expect that the code will be automatically filled-in on their behalf when they choose to receive the zero-tap code through WhatsApp.",
  zeroTapTermsRequired: "This box must be checked to submit this template.",
  apps: "App setup",
  appsHint: "You can add up to 5 apps.",
  packageName: "Package name",
  packageNamePlaceholder: "Enter text (com.example.myapplication)",
  signatureHash: "App signature hash",
  signatureHashPlaceholder: "Enter text",
  addApp: "Add another app",
  removeApp: "Remove app",
  maxApps: "You can add up to 5 apps.",
  securityRecommendation: "Add security recommendation",
  securityRecommendationText: "For your security, do not share this code.",
  expirationTime: "Add expiry time for the code",
  expirationTimeHint:
    "After the code has expired, the autofill button will be disabled.",
  expiresIn: "Expires in",
  minutes: "minutes",
  autofillText: "Autofill",
  copyCodeText: "Copy code",
  defaultAutofill: "Autofill",
  defaultCopyCode: "Copy Code",
  ttlToggle: "Set custom validity period",
  /** Infotips (same wording as WhatsApp Manager). */
  tips: {
    ttl: "The message validity period is different from expiration time for the code. Code expiration is content you can add to your message so customers know when the OTP passcode expires.",
    autofill:
      "Autofill only works when your customer requests a code from the same device that has their WhatsApp account. If autofill isn't possible, a copy code message will be sent.",
    copyCode:
      "Customers tap the button to copy the code and then paste it in your app themselves. Copy code works best for customers who request the code on a device that does not have their WhatsApp account.",
  },
  ttlDefault: (label: string) =>
    `If you don't set a custom validity period, the standard ${label} WhatsApp message validity period will be applied.`,
  ttlInput: "Validity period (seconds)",
  ttlRange: (min: number, max: number) => `${min} - ${max}`,
  ttlAuthNote:
    "Authentication templates support TTL. It's recommended to set a validity period that is equal to or less than your code expiration time to ensure the code is still usable when users get the message.",
  ttlUtilityNote:
    "It's recommended to set a validity period that is equal to or less than your code expiration time to ensure the code is still usable when users get the message.",
  confirmSubmitTitle: "Submit template for review?",
  confirmSubmitMessage: (language: string) =>
    `Your template will be submitted to Meta for review in ${language}.`,
  confirmUpdateTitle: "Update template?",
  confirmUpdateMessage: "The template will be re-submitted to Meta for review.",
  created: "Template submitted successfully!",
  updated: "Template updated successfully!",
  submitFailed: "An unknown error occurred while submitting the template.",
  needsWaba: "Please select a valid WABA account before submitting.",
  fixErrorsAt: (section: string) =>
    `Please fix the highlighted fields in ${section}.`,
  errorSections: {
    template: "Template name and language",
    content: "Content",
    buttons: "Buttons",
    lto: "Limited-time offer",
    codeDelivery: "Code delivery setup",
    otpButtons: "Buttons",
    authContent: "Content",
    ttl: "Message validity period",
    catalog: "Catalog format",
    carousel: "Carousel",
  },
  /** "Carousel · Card 2" in the fix-errors toast. */
  errorSectionCard: (section: string, card: number) =>
    `${section} · Card ${card}`,
  discardTitle: "Discard this template?",
} as const;

export const WA_PREVIEW_TEXT = {
  /** Setup-step demo screens (visual only). */
  demo: {
    flowTitle: "Sign up",
    flowIntro: "Join us to get early access to offers.",
    flowFields: ["First name", "Last name", "Email", "Phone number"],
    flowSubmit: "Sign up",
    catalogTitle: "Catalog",
    catalogItems: 4,
  },
  title: "Template preview",
  homeScreen: "Home",
  lockScreen: "Lock",
  screen: "Preview screen",
  appName: "WhatsApp",
  now: "now",
  businessName: "Relaycast",
  today: "Today",
  seeAllOptions: "See all options",
  location: "Location",
  document: "Document",
  sampleCode: "123456",
  authBody: (code: string) => `*${code}* is your verification code.`,
  authExpires: (minutes: number) => `This code expires in ${minutes} minutes.`,
  offerCode: (code: string) => `Code: ${code}`,
  offerCodePlaceholder: "OFFER_CODE",
  offerEnds: "Offer ends in 23:59:59",
  orderTitle: "Your order",
  orderItems: "2 items",
  orderTotal: "Total",
  orderAmount: "₹1,499.00",
  catalogTitle: "View our catalog",
  catalogSubtitle: "Browse products and order in the chat",
  productName: "Product name",
  productPrice: "₹799.00",
  productFallback: "Product",
  emptyBody: "Your message will appear here",
  contactInfo: "Share Contact Info",
  copyOfferCode: "Copy offer code",
  verified: "Verified business",
} as const;

export const WA_VALIDATION_TEXT = {
  nameRequired: "Template name is required and cannot be empty.",
  nameTooLong: "Template name cannot exceed 512 characters.",
  nameChars:
    "Template name can only contain letters, numbers, and underscores. Spaces and special characters are not allowed.",
  nameStartUnderscore: "Template name cannot start with an underscore.",
  nameEndUnderscore: "Template name cannot end with an underscore.",
  nameDoubleUnderscore: "Template name cannot contain consecutive underscores.",
  headerTextRequired:
    "Header text is required when header format is set to Text.",
  headerTextTooLong: "Header text cannot exceed 60 characters.",
  headerMediaRequired: (kind: string, format: string) =>
    `Please upload a ${kind} file when header format is set to ${format}.`,
  headerOneVariable: "Only one variable can be added to the header",
  headerExamples: "Please provide examples for all header variables.",
  bodyRequired: "Body text is required.",
  bodyTooLong: "Body text cannot exceed 1024 characters.",
  bodyMaxVariables: "You can add up to 10 variables in the body",
  bodyExamples: "Please provide examples for all body variables.",
  buttonTextRequired: {
    QUICK_REPLY: "Button text is required for Quick Reply buttons.",
    URL: "Button text is required for URL buttons.",
    PHONE_NUMBER: "Button text is required for Phone Number buttons.",
    FLOW: "Button text is required for Flow buttons.",
  },
  urlRequired: "Website URL is required for URL buttons.",
  urlInvalid: "Enter a valid URL starting with http:// or https://",
  urlScheme: "Website URL must start with http:// or https://",
  sampleRequired: "Add a sample URL as Website URL/value (any value after /).",
  sampleNoValue: "Sample URL must include a /value after the Website URL.",
  samplePrefix:
    "Sample URL must start with the Website URL followed by /value.",
  sampleEmptyValue: "Sample URL must include a value after the Website URL.",
  sampleSlash:
    "Sample URL value cannot contain '/'. Use Website URL/value (single segment).",
  trackingDomain: "Domain is required for tracking URL.",
  phoneRequired: "Phone number is required for Phone Number buttons.",
  phoneInvalid: "Enter a valid phone number (8–15 digits).",
  flowIdRequired: "Flow ID is required for Flow buttons.",
  navigateScreenRequired:
    "Navigate Screen is required when Flow Action is set to Navigate Screen.",
  copyCodeRequired: "Copy code is required for Copy Code buttons.",
  duplicateQuickReply:
    "No two Quick Reply buttons can have the same button name.",
  duplicateCta: "No two Call to Action buttons can have the same button name.",
  contactInfoHeaderFooter:
    "Header and Footer are not supported with the Request Contact Info button. Please remove both to continue.",
  contactInfoHeader:
    "Header is not supported with the Request Contact Info button. Please remove the header to continue.",
  contactInfoFooter:
    "Footer is not supported with the Request Contact Info button. Please remove the footer to continue.",
  ltoTextRequired: "Offer text is required and cannot be empty.",
  ltoTextTooLong: "Offer text cannot exceed 16 characters.",
  ltoCopyCodeFirst:
    "Limited-Time Offer requires 'Copy code' button as the first button.",
  copyCodeTextLength: "Copy code text must be 1–25 characters.",
  autofillTextLength: "Autofill text must be 1–25 characters.",
  appsRequired:
    "Add at least one app with Package name and 11-character Signature hash.",
  packageRequired: "Package name is required.",
  hashRequired: "App signature hash is required.",
  hashLength: "Your signature hash must be 11 characters long.",
  expirationRange: "Enter a value between 1 and 90.",
  ttlRequired: "Validity period is required",
  ttlRange: (min: number, max: number) =>
    `Must be between ${min} and ${max} seconds`,
  mediaTooLarge: (mb: string) => `File size must be less than ${mb}MB`,
  mediaType: (accept: string) =>
    `Invalid file type. Please select a ${accept} file.`,
  mediaUploadFailed: "Media upload failed. Please try again.",
  multiProductHeader:
    "Header text is required for multi-product catalog templates.",
  cardMediaMissing: (format: string) => `Header ${format} is missing.`,
  cardGifMissing: "Header media is missing (upload an MP4 for GIF header).",
  cardBodyRequired: "Body text is required.",
  cardBodyTooLong: "Card body cannot exceed 160 characters.",
  cardButtonTypesMatch: "Button types must match across all carousel cards.",
  cardButtonTextTooLong: "Button text cannot exceed 25 characters.",
} as const;

/** Sample messages for the setup-step preview (per type). */
export const WA_SAMPLE_TEXT = {
  custom: {
    header: "Our new collection is here",
    body: "Hi *{{1}}*, our summer collection just dropped. Get 15% off this week only with code SUMMER15.",
    footer: "Reply STOP to unsubscribe",
    quickReply: "Show me",
    visit: "Shop now",
    example: "Asha",
  },
  utilityCustom: {
    body: "Hi {{1}}, your appointment is confirmed for *Tuesday at 4:30 PM*. Reply below if you need to reschedule.",
    footer: "Relaycast Clinic",
    quickReply: "Reschedule",
    example: "Rahul",
  },
  flows: {
    body: "Book your next visit in a few taps. It takes less than a minute.",
    button: "Book now",
  },
  orderDetails: {
    header: "Complete your order",
    body: "Hi {{1}}, you left items in your cart. Review and pay to complete your purchase.",
    example: "Meera",
  },
  orderStatus: {
    body: "Your order *#1042* has been shipped and will arrive by Friday.",
    footer: "Track it anytime in the app",
  },
  lto: {
    offer: "Expiring offer!",
    body: "Hurry, {{1}}! Our biggest sale of the season ends tonight.",
    code: "SALE50",
    visit: "Shop sale",
    example: "Kabir",
  },
  catalog: {
    body: "Browse our latest collection and order right here in the chat.",
  },
  carousel: {
    body: "Pick your favourite from this week's best sellers.",
    cards: [
      "Classic sneakers, now in three colours.",
      "Lightweight running shoes for every day.",
    ],
    shop: "Shop now",
    more: "More like this",
  },
} as const;

/** Dev-console log labels for this API (shared/lib/logger, dev only). */
export const WA_API_LOG_TEXT = {
  request: (operation: string) =>
    `[WhatsApp template] ${operation} request JSON`,
  response: (operation: string) =>
    `[WhatsApp template] ${operation} response JSON`,
} as const;
