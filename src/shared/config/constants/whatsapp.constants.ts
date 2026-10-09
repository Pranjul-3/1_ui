export const EMBEDDED_SIGNUP_TEXT = {
  pageTitle: "WhatsApp phone numbers",
  pageSubtitle:
    "Connect a WhatsApp Business Account with Meta embedded signup.",
  connect: "Add WABA",
  sync: "Sync",
  syncNeedsWaba:
    "Select a WhatsApp Business Account to sync its phone numbers.",
  synced: "Phone numbers synced.",
  syncFailed: "Could not sync the phone numbers.",
  wabaLabel: "WhatsApp Business Account",
  wabaPlaceholder: "Select a WABA",
  noWabas: "No WhatsApp Business Accounts connected yet.",
  emptyNumbers: "No phone numbers found for this WABA.",
  downloadFileName: "whatsapp_phone_numbers",
  mockModeNotice:
    "Demo mode: the API responses are simulated (the Facebook popup is real). Set VITE_USE_MOCK_API=false to use the real backend.",

  status: {
    loadingSdk: "Loading Facebook SDK…",
    authenticating: "Waiting for Meta login…",
    awaitingDetails: "Finish the steps in the Meta window…",
    submitting: "Connecting your WhatsApp Business Account…",
    completed: "WhatsApp Business Account connected successfully!",
  },

  errors: {
    notReady: "Embedded signup is not ready yet. Please wait a moment.",
    noAppId:
      "Meta App ID is not set (META_APP_CONFIG.appId in embeddedSignup.config.ts).",
    noConfigId:
      "Embedded Signup configuration ID is not set (META_APP_CONFIG.configurationId).",
    noSolutionId:
      "Solution ID is not set (META_APP_CONFIG.solutionId), or set isBsp to true.",
    noProviderId: "Provider ID is not set (META_APP_CONFIG.providerId).",
    sdkLoadFailed:
      "Could not load the Facebook SDK. Please check your connection.",
    sdkNotReady: "Please wait, Facebook SDK is initializing",
    loginCancelled: "Meta login was cancelled or not authorised.",
    sessionError: "Session error occurred. Please try again.",
    // Same friendly mapping warcs used for embedded-signup API errors.
    providerUnavailable:
      "Provider ID is not available or has been deleted. Please contact support.",
    providerNotAssigned:
      "Provider ID is not assigned to the channel. Please verify your configuration.",
    invalidPhoneNumberId:
      "Invalid phone number ID. Please try the signup process again.",
    invalidWabaId: "Invalid WhatsApp Business Account ID. Please try again.",
    invalidAuthCode:
      "Authentication code is invalid or expired. Please try again.",
    generic: "Failed to complete the signup process. Please try again.",
  },

  columns: {
    phoneNumber: "Phone Number",
    phoneNumberId: "Phone Number ID",
    displayName: "Display Name",
    region: "Data Region",
    tier: "Tier",
    quality: "Quality",
    blueTick: "Blue Tick",
    status: "Status",
    blueTickEnabled: "Enabled",
    blueTickDisabled: "Disabled",
  },
} as const;
