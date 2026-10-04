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
} as const;
