/** GET channels */
export interface Channel {
  id: number;
  channel_name: string;
  status?: number;
}

export type ChannelName = "RCS" | "WHATSAPP" | "SMS";
