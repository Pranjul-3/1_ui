import {
  BadgeCheck,
  Copy,
  Eye,
  Pencil,
  Rocket,
  RotateCw,
  Terminal,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { ROW_ACTIONS_TEXT } from "@/shared/config/constants";
import type { RowAction } from "./RowActions.types";

type Preset = Omit<RowAction<never>, "onSelect">;

/**
 * Common actions. Spread one and add a handler:
 * `{ ...ROW_ACTION_PRESETS.edit, onSelect: (row) => edit(row.id) }`
 */
export const ROW_ACTION_PRESETS = {
  edit: {
    key: "edit",
    label: ROW_ACTIONS_TEXT.edit,
    icon: <Pencil size={16} />,
  },
  clone: {
    key: "clone",
    label: ROW_ACTIONS_TEXT.clone,
    icon: <Copy size={16} />,
  },
  duplicate: {
    key: "duplicate",
    label: ROW_ACTIONS_TEXT.duplicate,
    icon: <Copy size={16} />,
  },
  assign: {
    key: "assign",
    label: ROW_ACTIONS_TEXT.assign,
    icon: <UserPlus size={16} />,
  },
  preview: {
    key: "preview",
    label: ROW_ACTIONS_TEXT.preview,
    icon: <Eye size={16} />,
  },
  launch: {
    key: "launch",
    label: ROW_ACTIONS_TEXT.launch,
    icon: <Rocket size={16} />,
  },
  retry: {
    key: "retry",
    label: ROW_ACTIONS_TEXT.retry,
    icon: <RotateCw size={16} />,
  },
  approve: {
    key: "approve",
    label: ROW_ACTIONS_TEXT.approve,
    icon: <BadgeCheck size={16} />,
  },
  reject: {
    key: "reject",
    label: ROW_ACTIONS_TEXT.reject,
    icon: <X size={16} />,
  },
  curl: {
    key: "curl",
    label: ROW_ACTIONS_TEXT.curl,
    icon: <Terminal size={16} />,
  },
  review: {
    key: "review",
    label: ROW_ACTIONS_TEXT.review,
    icon: <BadgeCheck size={16} />,
    tone: "info",
  },
  delete: {
    key: "delete",
    label: ROW_ACTIONS_TEXT.delete,
    icon: <Trash2 size={16} />,
    tone: "danger",
  },
} satisfies Record<string, Preset>;

export const MENU_WIDTH = 160;
export const MENU_ESTIMATED_HEIGHT = 220;
export const MENU_OFFSET = 4;
export const VIEWPORT_MARGIN = 8;
