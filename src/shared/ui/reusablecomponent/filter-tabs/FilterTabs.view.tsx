import type { CSSProperties } from "react";
import { cx } from "@/shared/lib";
import type { ChipTone } from "../chip";
import styles from "./FilterTabs.module.scss";

export interface FilterTab<TValue extends string> {
  value: TValue;
  label: string;
  /** Shown as a small badge after the label. */
  count?: number;
  /** Colour of the dot before the label (same tones as Chip); no tone = no dot (e.g. "All"). */
  tone?: ChipTone;
}

/**
 * - "normal": underline tabs (the active one is underlined).
 * - "slanted": underline tabs with a slanted, fading hairline between them.
 * - "boxed": one joined, bordered control; cells divided by full-height lines; the active cell is filled.
 */
export type FilterTabsVariant = "normal" | "slanted" | "boxed";

export interface FilterTabsProps<TValue extends string> {
  /** Look of the tabs. Default "normal". */
  variant?: FilterTabsVariant;
  tabs: FilterTab<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Tabs for filtering a list: dot + label + count; the active tab's dot blinks so it is clear which filter
 * is on. Three looks (`variant`): normal, slanted, boxed. Scrolls sideways when there are many.
 */
export function FilterTabs<TValue extends string>({ tabs, value, onChange, ariaLabel, variant = "normal", className }: FilterTabsProps<TValue>) {
  return (
    <div className={cx(styles.root, className)} data-variant={variant} role="group" aria-label={ariaLabel}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          className={styles.tab}
          data-tone={tab.tone}
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
          style={tab.tone ? ({ "--tone": `var(--filter-tab-${tab.tone})` } as CSSProperties) : undefined}
        >
          {tab.tone && <i aria-hidden />}
          {tab.label}
          {tab.count !== undefined && <span>{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}
