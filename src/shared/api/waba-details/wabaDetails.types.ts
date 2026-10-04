/** GET business/{tucId}/waba_details (warcs get-waba-details). */
export interface WabaDetail {
  id: number;
  tuc_id: number;
  waba_bot_id: string;
  waba_name: string;
  provider_id: number;
  is_mm_lite: boolean;
  state: string;
  status: number;
  msg_type_id: number | null;
  update_by: string | null;
  created_on: string;
  updated_on: string;
  data: { timezone_id?: string; message_template_namespace?: string };
}

export interface WabaDetailsParams {
  tucId: number;
}
