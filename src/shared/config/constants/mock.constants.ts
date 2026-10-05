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
  tucName: "Demo TUC",
  providerName: "Meta Direct",
  businessName: "Demo Business",
  newBusinessName: "New Business",
  wabaName: (suffix: string) => `WABA ${suffix}`,
  wabaNames: ["Relaycast Retail", "Relaycast Support", "Relaycast Middle East"],
  tucNotFound: (tucId: number) => `TUC ${tucId} not found`,
  // Must contain the same phrases warcs maps to friendly messages.
  providerNotAvailable: "provider_id is not available",
  providerNotAssigned: (providerId: number, channelId: number) =>
    `provider_id ${providerId} is not assigned to channel_id ${channelId}`,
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
  seedRejectedName: "loan_offer_blast",
  seedRejectedText: "Get an instant loan approved in 5 minutes! No documents needed. Click now.",
  seedRejectedReason: "Template content violates the promotional messaging policy.",
  seedRejectedLongName: "kyc_update_reminder",
  seedRejectedLongText: "Dear customer, update your KYC today to keep your account active.",
  seedRejectedLongReason:
    "The template was rejected by the operator.\n\n1. Variables must not be placed at the start or end of the message.\n2. The message mentions account suspension, which needs a registered header for banking alerts.\n3. URLs must use the registered domain for this sender.\n4. Abbreviations such as KYC must be expanded once in the message.\n5. Promotional words are not allowed in transactional templates.\n\nPlease edit the template and submit it again for review.",
} as const;

/** Dummy WhatsApp template data (texts the mock backend answers with). */
export const MOCK_WA_TEXT = {
  notFound: (id: number | string) => `Template ${id} not found`,
  usedInCampaigns: "Template is used in active campaigns",
  created: "Template created successfully",
  updated: "Template updated successfully",
  deleted: "Template deleted successfully",
  rejected: "Template content does not comply with WhatsApp Business Policy.",
  quality: { high: "HIGH", medium: "MEDIUM" },
  seed: {
    welcome: { name: "welcome_offer", header: "Welcome to Relaycast", body: "Hi {{1}}, enjoy *20% off* on your first order. Use code {{2}} at checkout.", footer: "Reply STOP to opt out", quickReply: "Shop now", examples: ["Asha", "WELCOME20"] },
    order: { name: "order_shipped_update", body: "Your order {{1}} has been shipped and will be delivered by {{2}}.", footer: "Thank you for shopping with us", examples: ["#1042", "Friday"] },
    otp: { name: "login_otp" },
    lto: { name: "festive_flash_sale", body: "Hurry {{1}}! Our festive sale ends soon.", offer: "Flash sale!", code: "FEST50", visit: "Shop sale", url: "https://www.example.com/sale", examples: ["Rahul"] },
    catalog: { name: "spring_catalog", body: "Our spring range is here. Tap below to browse the full catalog." },
    carousel: {
      name: "weekly_picks",
      body: "Hi {{1}}, here are this week's picks for you.",
      examples: ["Sara"],
      cards: ["Classic sneakers in three colours.", "Lightweight running shoes."],
      shop: "Shop now",
      url: "https://example.com/shop",
      more: "More like this",
    },
    flow: { name: "book_appointment", body: "Book your next appointment in a few taps.", button: "Book now", flowId: "1234567890", screen: "WELCOME" },
  },
} as const;
