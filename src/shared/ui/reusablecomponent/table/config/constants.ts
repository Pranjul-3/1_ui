import type { RowId } from "../Table.types";

export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
export const DEFAULT_MIN_CHARS_FOR_SUGGESTIONS = 2;
export const SKELETON_ROW_COUNT = 6;

/** Joins the selected values of a multi-select filter into one string. */
export const MULTI_VALUE_DELIMITER = ",";

/** Nested objects searched when a field is missing from the row itself. */
export const NESTED_VALUE_KEYS = ["data"] as const;

/** Exact-match words, so "active" does not also match "inactive". */
export const EXACT_MATCH_WORDS = ["active", "inactive", "true", "false"];

/** Viewport space kept free below the table when `fitToViewport` is on. */
export const VIEWPORT_BOTTOM_GAP = 24;
export const MIN_FIT_HEIGHT = 200;

export const defaultGetRowId = (row: unknown, index: number): RowId => {
  const record = row as { id?: RowId; serialNumber?: RowId } | null;
  return record?.id ?? record?.serialNumber ?? index;
};

/** Multi-select filters show this many chips; the rest are in the "+N" tooltip (removable there too). */
export const TABLE_FILTER_VISIBLE_CHIPS = 1;

/** Floating "Applied filters" panel size (px). */
export const APPLIED_FILTERS_PANEL_WIDTH = 300;
export const APPLIED_FILTERS_PANEL_MAX_HEIGHT = 320;
