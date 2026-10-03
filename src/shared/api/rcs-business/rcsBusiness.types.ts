/** GET business/rcs/tuc/{tucId}/channel/{channelId}/get_business */
export interface RcsMsgTypeConfig {
  id?: number;
  /** 1 = active */
  status: number;
  provider_id?: number;
  data: {
    waba_bot_id?: string | null;
    cust_id?: string | null;
    waba_name?: string;
  };
}

export interface RcsProfileConfig {
  msg_type_id: number;
  msg_type_config: RcsMsgTypeConfig[];
}

export interface RcsSenderProfile {
  profile_name: string;
  profile_config: RcsProfileConfig[];
}

export interface RcsBusinessResponse {
  tuc_id: number;
  tuc_name: string;
  sender_profile_name: RcsSenderProfile[];
  message?: string;
}

export interface RcsBusinessParams {
  tucId: number;
  channelId: number;
}
