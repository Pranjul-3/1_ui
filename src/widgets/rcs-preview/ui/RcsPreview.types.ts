import type { RcsRichTemplateData } from "@/shared/api/rcs-template";
import type { PreviewScreen } from "../lib/previewModel";

export interface RcsPreviewProps {
  data: RcsRichTemplateData;
  /** Business name shown as the sender. */
  senderName?: string;
  /** Heading shown left of the Home / Lock toggle. */
  title?: string;
  defaultScreen?: PreviewScreen;
  /** Hide the Home / Lock toggle. */
  hideControls?: boolean;
  /** The phone fills this element's height; give it a height (or flex: 1 in a sized column). */
  className?: string;
}
