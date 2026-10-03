/** GET wa_onboard/{tucId}/{wabaId}/phoneNumbers → { data: WhatsAppPhoneNumber[] } (or a bare array) */
export interface WhatsAppPhoneNumber {
  id: string;
  waba_id: string;
  waba_name: string;
  status: string;
  phone_number_id: string;
  provider_id: string;
  throughput: { level: string };
  is_official_business_account: string;
  verified_name: string;
  display_phone_number: string;
  quality_rating: string;
  messaging_limit_tier: string;
  outgoing_throughput: number;
  region_code: string;
  is_coexistence?: boolean;
}

export interface WhatsAppPhoneNumbersResponse {
  data: WhatsAppPhoneNumber[];
}

export interface PhoneNumbersParams {
  tucId: number;
  wabaId: string;
}
