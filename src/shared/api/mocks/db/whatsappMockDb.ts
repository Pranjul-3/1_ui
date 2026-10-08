import type { WabaDetail } from "../../waba-details";
import { mockError } from "../../core";
import { MOCK_API_TEXT, MOCK_BULK_TEXT } from "@/shared/config/constants";
import type { WhatsAppPhoneNumber } from "../../phone-numbers/phoneNumbers.types";

/**
 * In-memory dummy backend. It holds data across calls, so a successful signup
 * shows up in the following GET requests, the same way the real backend behaves.
 */
const MOCK_PROVIDER_ID = 7;

/** Dummy WABAs of the demo TUC (the first one is an MM Lite WABA). */
export const MOCK_WABA_IDS = [
  "104512345678901",
  "104512345678902",
  "104512345678903",
] as const;
export const MOCK_MM_LITE_WABAS: string[] = [MOCK_WABA_IDS[0]];

/** tucId → WABA ids */
const wabasByTuc = new Map<number, string[]>([[2001, [...MOCK_WABA_IDS]]]);

const phone = (
  wabaId: string,
  index: number,
  display: string,
  region: string,
): WhatsAppPhoneNumber => ({
  id: String(index),
  waba_id: wabaId,
  waba_name: MOCK_API_TEXT.wabaName(wabaId.slice(-3)),
  status: "CONNECTED",
  phone_number_id: `10987654321000${index}`,
  provider_id: String(MOCK_PROVIDER_ID),
  throughput: { level: "STANDARD" },
  is_official_business_account: "false",
  verified_name: MOCK_API_TEXT.businessName,
  display_phone_number: display,
  quality_rating: "GREEN",
  messaging_limit_tier: "TIER_1K",
  outgoing_throughput: 80,
  region_code: region,
});

/** More numbers on the first WABA (so its table has 10+ rows): mixed status, quality, tier and region. */
const REGION_BY_PREFIX: Array<[string, string]> = [
  ["+971", "AE"],
  ["+44", "GB"],
  ["+1", "US"],
];
const bulkPhones: WhatsAppPhoneNumber[] = MOCK_BULK_TEXT.phones.map(
  (display, i) => ({
    ...phone(
      MOCK_WABA_IDS[0],
      10 + i,
      display,
      REGION_BY_PREFIX.find(([p]) => display.startsWith(p))?.[1] ?? "IN",
    ),
    status: ["CONNECTED", "CONNECTED", "PENDING", "DISCONNECTED"][i % 4],
    quality_rating: ["GREEN", "YELLOW", "GREEN", "RED"][i % 4],
    messaging_limit_tier: ["TIER_1K", "TIER_10K", "TIER_100K", "TIER_250"][
      i % 4
    ],
  }),
);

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
      ...bulkPhones,
    ],
  ],
  [
    `2001:${MOCK_WABA_IDS[1]}`,
    [phone(MOCK_WABA_IDS[1], 2, "+91 99887 76655", "IN")],
  ],
  [
    `2001:${MOCK_WABA_IDS[2]}`,
    [phone(MOCK_WABA_IDS[2], 3, "+971 50 123 4567", "AE")],
  ],
]);

export const whatsappMockDb = {
  /** Name + MM Lite flag of each WABA of the TUC. */
  getWabaDetails(tucId: number): WabaDetail[] {
    return (wabasByTuc.get(tucId) ?? []).map((id, i) => ({
      id: i + 1,
      tuc_id: tucId,
      waba_bot_id: id,
      waba_name:
        MOCK_API_TEXT.wabaNames[i] ?? MOCK_API_TEXT.wabaName(id.slice(-3)),
      provider_id: MOCK_PROVIDER_ID,
      is_mm_lite: MOCK_MM_LITE_WABAS.includes(id),
      state: "ACTIVE",
      status: 1,
      msg_type_id: null,
      update_by: null,
      created_on: "2026-01-01T00:00:00Z",
      updated_on: "2026-01-01T00:00:00Z",
      data: {},
    }));
  },

  getWabaIds(tucId: number): string[] {
    return wabasByTuc.get(tucId) ?? [];
  },

  /** Unknown WABA → 404, like the real API. */
  getPhoneNumbers(tucId: number, wabaId: string): WhatsAppPhoneNumber[] {
    return (
      phonesByWaba.get(`${tucId}:${wabaId}`) ??
      mockError(404, MOCK_API_TEXT.noPhoneNumbers(tucId, wabaId))
    );
  },

  /** Called by the embedded-signup mock after a successful onboarding. */
  addOnboardedNumber(input: {
    tucId: number;
    wabaId: string;
    phoneNumberId: string;
    providerId: number;
    isCoexistence: boolean;
  }) {
    const wabas = wabasByTuc.get(input.tucId) ?? [];
    if (!wabas.includes(input.wabaId))
      wabasByTuc.set(input.tucId, [...wabas, input.wabaId]);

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
