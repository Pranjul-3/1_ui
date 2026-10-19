// Dummy values used until the real APIs are connected.

export const MOCK_USER = {
  name: "Demo User",
  role: "TUC",
  accountId: 2001,
  userId: 2001,
  /** warcs builds update_by as "<ip>|<userId>"; the ip is unknown in the browser. */
  ip: "unknown",
} as const;

export const MOCK_CREDITS = 50;
export const MOCK_HAS_UNREAD_NOTIFICATIONS = true;

/** Names and server messages used by the dummy (mock) backend. */
export const MOCK_API_TEXT = {
  phoneSyncStarted: "Phone number sync started",
  businessName: "Demo Business",
  newBusinessName: "New Business",
  wabaName: (suffix: string) => `WABA ${suffix}`,
  wabaNames: ["Relaycast Retail", "Relaycast Support", "Relaycast Middle East"],
  // Must contain the same phrases warcs maps to friendly messages.
  noPhoneNumbers: (tucId: number, wabaId: string) =>
    `No phone numbers found for TUC ${tucId} and WABA ${wabaId}`,
  required: (field: string) => `${field} is required`,
  signupCompleted: "Embedded signup completed",
  // RCS dummy backend
  rcsTucName: "Demo TUC",
  rcsProfiles: { bank: "Relaycast Bank", retail: "Relaycast Retail" },
  rcsMessageTypes: {
    transactional: "Transactional",
    promotional: "Promotional",
    otp: "OTP",
  },
  rcsProviders: { jio: "Jio", vi: "Vi" },
  templateNotFound: (id: number) => `Template ${id} not found`,
  templateExists: (name: string) => `Template name ${name} already exists`,
  templateDeleted: "Template deleted successfully",
  seedTextName: "welcome_offer",
  seedText:
    "Hi [name], welcome to Relaycast Bank! Your account is ready. Tap below to explore your new benefits.",
  seedReply: "Explore",
  seedUrlButton: "Visit website",
  seedCardName: "festive_sale_card",
  seedCardTitle: "Festive Sale is live",
  seedCardDescription:
    "Flat 20% off on all cards this week. Offer valid till Sunday.",
  seedCardReply: "Shop now",
  seedMediaName: "order_shipped_card",
  seedMediaTitle: "Hi [name], your order is on its way",
  seedMediaDescription:
    "Order [order_id] has shipped and will arrive by [eta].",
  seedMediaTrack: "Track order",
  seedMediaUrl: "https://track.example.com/[order_id]",
  seedMediaBanner: "[banner_url]",
  seedRejectedName: "loan_offer_blast",
  seedRejectedText:
    "Get an instant loan approved in 5 minutes! No documents needed. Click now.",
  seedRejectedReason:
    "Template content violates the promotional messaging policy.",
  seedRejectedLongName: "kyc_update_reminder",
  seedRejectedLongText:
    "Dear customer, update your KYC today to keep your account active.",
  seedRejectedLongReason:
    "The template was rejected by the operator.\n\n1. Variables must not be placed at the start or end of the message.\n2. The message mentions account suspension, which needs a registered header for banking alerts.\n3. URLs must use the registered domain for this sender.\n4. Abbreviations such as KYC must be expanded once in the message.\n5. Promotional words are not allowed in transactional templates.\n\nPlease edit the template and submit it again for review.",
} as const;

/** Dummy WhatsApp template data (texts the mock backend answers with). */
export const MOCK_WA_TEXT = {
  syncDone: "Templates synced successfully",
  notFound: (id: number | string) => `Template ${id} not found`,
  usedInCampaigns: "Template is used in active campaigns",
  created: "Template created successfully",
  updated: "Template updated successfully",
  deleted: "Template deleted successfully",
  rejected: "Template content does not comply with WhatsApp Business Policy.",
  quality: { high: "HIGH", medium: "MEDIUM" },
  seed: {
    welcome: {
      name: "welcome_offer",
      header: "Welcome to Relaycast",
      body: "Hi {{1}}, enjoy *20% off* on your first order. Use code {{2}} at checkout.",
      footer: "Reply STOP to opt out",
      quickReply: "Shop now",
      examples: ["Asha", "WELCOME20"],
    },
    order: {
      name: "order_shipped_update",
      body: "Your order {{1}} has been shipped and will be delivered by {{2}}.",
      footer: "Thank you for shopping with us",
      examples: ["#1042", "Friday"],
    },
    otp: { name: "login_otp" },
    lto: {
      name: "festive_flash_sale",
      body: "Hurry {{1}}! Our festive sale ends soon.",
      offer: "Flash sale!",
      code: "FEST50",
      visit: "Shop sale",
      url: "https://www.example.com/sale",
      examples: ["Rahul"],
    },
    catalog: {
      name: "spring_catalog",
      body: "Our spring range is here. Tap below to browse the full catalog.",
    },
    carousel: {
      name: "weekly_picks",
      body: "Hi {{1}}, here are this week's picks for you.",
      examples: ["Sara"],
      cards: [
        "Classic sneakers in three colours.",
        "Lightweight running shoes.",
      ],
      shop: "Shop now",
      url: "https://example.com/shop",
      more: "More like this",
    },
    media: {
      name: "spring_launch_media",
      body: "Hi {{1}}, our spring collection is here. Use code {{2}} at checkout.",
      examples: ["Asha", "SPRING10"],
      shop: "Shop the look",
      url: "https://shop.example.com/{{1}}",
      urlExample: "https://shop.example.com/spring",
      reply: "Not now",
    },
    flow: {
      name: "book_appointment",
      body: "Book your next appointment in a few taps.",
      button: "Book now",
      flowId: "1234567890",
      screen: "WELCOME",
    },
  },
} as const;

/** Dummy campaign backend: seed campaigns, templates and answers. */
export const MOCK_CAMPAIGN_TEXT = {
  // Dummy campaign report.
  report: {
    urls: [
      "https://shop.example.com/offers/weekend",
      "https://shop.example.com/app",
      "https://shop.example.com/cards/platinum",
      "https://shop.example.com/stores",
      "https://help.example.com/faq",
      "https://shop.example.com/offers/festive?utm_source=rcs&utm_campaign=autumn",
      "https://blog.example.com/new-arrivals",
      "https://shop.example.com/unsubscribe",
    ],
    buttons: [
      "Shop now",
      "View offer",
      "Call us",
      "Find a store",
      "Remind me later",
      "Talk to an agent",
      "Stop updates",
    ],
    batchName: (n: number) => `Batch ${n}`,
  },
  actions: {
    paused: "Campaign paused.",
    resumed: "Campaign resumed.",
    cancelled: "Campaign cancelled.",
    stopped: "Campaign stopped.",
    rescheduled: "Campaign rescheduled.",
    /** Like the real server: a finished campaign can't be paused / resumed / cancelled / stopped. */
    alreadyFinal: (status: string) =>
      `This campaign is already ${status.toLowerCase()}.`,
  },
  testSent: (n: number) =>
    `Test sent to ${n} ${n === 1 ? "number" : "numbers"}.`,
  seed: {
    welcome: "Welcome offer – October",
    reminder: "Payment reminder",
    festive: "Festive sale launch",
    flash: "Flash sale – weekend",
    loyalty: "Loyalty points update",
    rcsRunning: "Credit card offer",
    rcsCompleted: "Statement ready alert",
    created: "New year teaser",
    tested: "App update notice",
    pending: "Brand awareness push",
    rejected: "Promo – needs review",
    stopped: "Clearance sale",
    cancelled: "Webinar invite",
    failed: "Survey follow-up",
    failureReason: "Template was paused by the provider.",
    stopReason: "Stopped by the account owner: wrong discount in the message.",
  },
  files: { customers: "customers.csv", vip: "vip_list.csv" },
  columns: ["mobile", "first_name", "city", "offer_code"],
  vipColumns: ["phone", "name", "code"],
  phonebookGroups: ["All customers", "VIP members", "Newsletter", "Pune store"],
  saved: "Campaign saved",
  scheduled: "Campaign scheduled",
  deleted: "Campaign deleted",
  cloned: "Campaign cloned",
  removed: "File removed",
  primarySet: "Primary file set",
  notFound: (id: string) => `Campaign ${id} not found`,
  emptyFile: "The file is empty",
} as const;

/** Extra mock rows so every list / table has more than one page (10+ rows). */
export const MOCK_BULK_TEXT = {
  topics: [
    "order_update",
    "delivery_alert",
    "payment_due",
    "festive_offer",
    "account_notice",
    "feedback_request",
    "cart_reminder",
    "loyalty_points",
    "appointment_reminder",
    "policy_update",
    "new_arrivals",
    "service_outage",
  ],
  rcsName: (topic: string, n: number) => `${topic}_rcs_${n}`,
  rcsText: (topic: string) =>
    `Hello! A quick ${topic.replace(/_/g, " ")} from Relaycast Bank.`,
  rcsRejectedReason: "Content does not match the selected message type.",
  waName: (topic: string, n: number) => `${topic}_${n}`,
  waBody: (topic: string) =>
    `Hi {{1}}, here is your ${topic.replace(/_/g, " ")}.`,
  waExample: "Asha",
  waRejectedReason: "INVALID_FORMAT",
  phones: [
    "+91 98110 22334",
    "+91 98220 33445",
    "+91 98330 44556",
    "+91 98440 55667",
    "+91 98550 66778",
    "+91 98660 77889",
    "+971 52 234 5678",
    "+971 55 345 6789",
    "+44 7700 900123",
    "+44 7700 900456",
    "+1 202 555 0143",
    "+1 202 555 0178",
  ],
} as const;
