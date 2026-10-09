/** GET tucs/{tucId}: the TUC and the channels set up on it. */
export interface TucDetail {
  id: number;
  name: string;
  channels: TucChannel[];
  is_child_tuc?: number;
}

/** A channel on the TUC. `id` is the channel id every other API takes. */
export interface TucChannel {
  id: number;
  channel_name: string;
  /** 1 = active. */
  status: number;
  /** WhatsApp: Meta embedded signup is enabled for this TUC. */
  is_embedded?: boolean;
  providers?: number[];
  is_primary_provider?: number;
  wa_currency?: string;
}

export interface TucParams {
  tucId: number;
}

export type ChannelName = "RCS" | "WHATSAPP" | "SMS";

/** The app's own channel key (the one place it is defined; add a channel here). */
export type ChannelKey = "whatsapp" | "rcs";
