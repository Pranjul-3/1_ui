/** POST wa_onboard/embedded_signup body — identical to warcs-ui. */
export interface EmbeddedSignupRequest {
  provider_id: number;
  phone_number_id: string;
  waba_id: string;
  auth_code: string;
  tuc_id: number;
  /** Only sent (as `true`) for WhatsApp Business App coexistence onboarding. */
  is_coexistence?: true;
}

/**
 * Success body. warcs-ui does not read any field of it; extend this when the backend
 * contract is confirmed.
 */
export interface EmbeddedSignupResponse {
  message?: string;
  status?: string;
}
