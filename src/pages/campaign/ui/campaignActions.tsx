import type { ReactNode } from "react";
import {
  Ban,
  BarChart3,
  CalendarClock,
  Copy,
  Eye,
  Pause,
  Pencil,
  Play,
  Square,
  Trash2,
} from "lucide-react";
import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import type { CampaignAction } from "@/entities/campaign";

/** How each list action looks; "danger" ones always go to the ⋯ menu. */
export const ACTION_META: Record<
  CampaignAction,
  { label: string; icon: ReactNode; danger?: boolean }
> = {
  preview: { label: T.actions.preview, icon: <Eye size={15} /> },
  edit: { label: T.actions.edit, icon: <Pencil size={15} /> },
  clone: { label: T.actions.clone, icon: <Copy size={15} /> },
  reschedule: {
    label: T.actions.reschedule,
    icon: <CalendarClock size={15} />,
  },
  pause: { label: T.actions.pause, icon: <Pause size={15} /> },
  resume: { label: T.actions.resume, icon: <Play size={15} /> },
  stop: { label: T.actions.stop, icon: <Square size={15} />, danger: true },
  cancel: { label: T.actions.cancel, icon: <Ban size={15} />, danger: true },
  report: { label: T.actions.report, icon: <BarChart3 size={15} /> },
  delete: { label: T.actions.delete, icon: <Trash2 size={15} />, danger: true },
};

/** At most this many actions as buttons on the row; the rest are in the ⋯ menu. */
export const INLINE_ACTIONS = 2;
