import type { WaDraft } from "@/entities/wa-template";

export type WaPreviewScreen = "chat" | "lock";

export interface WaPreviewProps {
  draft: WaDraft;
  /** Sender name in the chat header (the WABA name). */
  businessName?: string | null;
  /** Heading above the phone. */
  title?: string;
  /** The phone fills this element's height; give it a height (or flex: 1 in a sized column). */
  className?: string;
  /** Setup step: loop a tap on the button and the screen it opens (Flows, Catalog). */
  demo?: boolean;
  /** Screen shown first: the open chat (home) or the lock-screen notification. Default "chat". */
  defaultScreen?: WaPreviewScreen;
  /** Hide the Home / Lock toggle. */
  hideControls?: boolean;
}
