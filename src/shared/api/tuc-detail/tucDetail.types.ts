/** GET tucs/{tucId} */
export interface TucChannel {
  id: number;
  status: number;
  channel_name: string;
  is_embedded: boolean;
  providers?: number[];
  /** Id of the primary provider for this channel. */
  is_primary_provider?: number;
}

export interface TucDetail {
  id: number;
  name: string;
  channels?: TucChannel[];
  is_child_tuc: number;
}

export interface TucDetailParams {
  tucId: number;
}
