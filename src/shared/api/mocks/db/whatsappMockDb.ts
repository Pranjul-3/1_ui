import { mockError } from "../../core";
import { MOCK_API_TEXT } from "@/shared/config/constants";
import type { WhatsAppPhoneNumber } from "../../phone-numbers/phoneNumbers.types";
import type { ProviderDetail } from "../../provider-detail/providerDetail.types";
import type { TucDetail } from "../../tuc-detail/tucDetail.types";

/**
 * In-memory dummy backend. It holds data across calls, so a successful signup
 * shows up in the following GET requests, the same way the real backend behaves.
 */
const MOCK_PROVIDER_ID = 7;
const env = import.meta.env;

const tucs = new Map<number, TucDetail>([
  [
    2001,
    {
      id: 2001,
      name: MOCK_API_TEXT.tucName,
      is_child_tuc: 0,
      channels: [
        { id: 1, status: 1, channel_name: "SMS", is_embedded: false, providers: [3] },
        { id: 2, status: 1, channel_name: "WHATSAPP", is_embedded: true, providers: [MOCK_PROVIDER_ID], is_primary_provider: MOCK_PROVIDER_ID },
      ],
    },
  ],
]);

const providers = new Map<number, ProviderDetail>([
  [
    MOCK_PROVIDER_ID,
    {
      id: MOCK_PROVIDER_ID,
      provider_name: MOCK_API_TEXT.providerName,
      channel_id: 2,
      status: 1,
      is_direct_meta: true,
      connectivity_id: 3,
      data: {
        // Put your real Meta app values in .env.local so the real Facebook popup works in demo mode.
        app_id: env.VITE_FB_APP_ID ?? "",
        spbm_id: "mock-spbm",
        app_secret: "mock-secret",
        solution_id: env.VITE_FB_SOLUTION_ID ?? "",
        bearer_token: "mock-token",
        system_user_id: ["mock-system-user"],
        configuration_id: env.VITE_FB_CONFIG_ID ?? "",
        is_bsp: env.VITE_FB_IS_BSP === "true",
      },
    },
  ],
]);

/** tucId → WABA ids */
const wabasByTuc = new Map<number, string[]>([[2001, ["104512345678901"]]]);

/** `${tucId}:${wabaId}` → phone numbers */
const phonesByWaba = new Map<string, WhatsAppPhoneNumber[]>([
  [
    "2001:104512345678901",
    [
      {
        id: "1",
        waba_id: "104512345678901",
        waba_name: MOCK_API_TEXT.businessName,
        status: "CONNECTED",
        phone_number_id: "109876543210001",
        provider_id: String(MOCK_PROVIDER_ID),
        throughput: { level: "STANDARD" },
        is_official_business_account: "false",
        verified_name: MOCK_API_TEXT.businessName,
        display_phone_number: "+91 98765 43210",
        quality_rating: "GREEN",
        messaging_limit_tier: "TIER_1K",
        outgoing_throughput: 80,
        region_code: "IN",
      },
    ],
  ],
]);

export const whatsappMockDb = {
  getTuc(tucId: number): TucDetail {
    return tucs.get(tucId) ?? mockError(404, MOCK_API_TEXT.tucNotFound(tucId));
  },

  getProvider(providerId: number): ProviderDetail {
    return providers.get(providerId) ?? mockError(404, MOCK_API_TEXT.providerNotAvailable);
  },

  getWabaIds(tucId: number): string[] {
    return wabasByTuc.get(tucId) ?? [];
  },

  /** Unknown WABA → 404, like the real API. */
  getPhoneNumbers(tucId: number, wabaId: string): WhatsAppPhoneNumber[] {
    return phonesByWaba.get(`${tucId}:${wabaId}`) ?? mockError(404, MOCK_API_TEXT.noPhoneNumbers(tucId, wabaId));
  },

  /** Called by the embedded-signup mock after a successful onboarding. */
  addOnboardedNumber(input: { tucId: number; wabaId: string; phoneNumberId: string; providerId: number; isCoexistence: boolean }) {
    const wabas = wabasByTuc.get(input.tucId) ?? [];
    if (!wabas.includes(input.wabaId)) wabasByTuc.set(input.tucId, [...wabas, input.wabaId]);

    const key = `${input.tucId}:${input.wabaId}`;
    const list = phonesByWaba.get(key) ?? [];
    if (list.some((p) => p.phone_number_id === input.phoneNumberId)) return;
    const suffix = input.phoneNumberId.slice(-4);
    phonesByWaba.set(key, [
      ...list,
      {
        id: String(Date.now()),
        waba_id: input.wabaId,
        waba_name: MOCK_API_TEXT.wabaName(input.wabaId.slice(-4)),
        status: "CONNECTED",
        phone_number_id: input.phoneNumberId,
        provider_id: String(input.providerId),
        throughput: { level: "STANDARD" },
        is_official_business_account: "false",
        verified_name: MOCK_API_TEXT.newBusinessName,
        display_phone_number: `+91 90000 ${suffix.padStart(5, "0")}`,
        quality_rating: "UNKNOWN",
        messaging_limit_tier: "TIER_250",
        outgoing_throughput: 80,
        region_code: "IN",
        is_coexistence: input.isCoexistence,
      },
    ]);
  },
};
