/** GET msg_type_mapping/{providerId}/msgtypes */
export interface MessageType {
  id: number;
  /** e.g. "Transactional", "Promotional", "OTP" */
  name: string;
  status: number;
  enabled?: boolean;
}

export interface MessageTypesParams {
  providerId: number;
}
