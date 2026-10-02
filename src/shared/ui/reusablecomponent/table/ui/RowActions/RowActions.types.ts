import type { ReactNode } from "react";

export type RowActionTone = "default" | "info" | "danger";

export interface RowAction<TRecord> {
  key: string;
  label: string;
  icon?: ReactNode;
  tone?: RowActionTone;
  disabled?: boolean;
  onSelect: (record: TRecord) => void;
}

export interface RowActionsProps<TRecord> {
  record: TRecord;
  /** Shown in the given order. */
  actions: RowAction<TRecord>[];
  disabled?: boolean;
  /** Tooltip while `disabled`. */
  disabledReason?: string;
}

export interface MenuPosition {
  top?: number;
  bottom?: number;
  left: number;
}
