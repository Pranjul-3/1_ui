import { useRef, useState, type CSSProperties } from "react";
import { Check, ChevronDown } from "lucide-react";
import { FILTER_TABS_TEXT } from "@/shared/config/constants";
import { FOCUS_KEEP_ATTR, cx, formatCount } from "@/shared/lib";
import type { ChipTone } from "../chip";
import { Popover } from "../popover";
import { FILTER_TABS_MAX_VISIBLE } from "./FilterTabs.config";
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
 * - "boxed": one joined, bordered control; cells divided by full-height lines; the active cells are filled.
 * - "pills": separate rounded pills (a chart legend); while one is active the others fade.
 */
export type FilterTabsVariant = "normal" | "slanted" | "boxed" | "pills";

interface FilterTabsBase<TValue extends string> {
  tabs: FilterTab<TValue>[];
  ariaLabel: string;
  /** Look of the tabs. Default "normal". */
  variant?: FilterTabsVariant;
  /**
   * Show at most this many tabs (the "All" tab counts); the rest open from a "More ▾" tab as a list. What
   * is picked inside it stays visible on the "More" tab. Default 4.
   */
  maxVisible?: number;
  className?: string;
}

/** One value at a time. */
interface SingleSelect<TValue extends string> extends FilterTabsBase<TValue> {
  isMultiSelect?: false;
  clearable?: false;
  value: TValue;
  onChange: (value: TValue) => void;
}

/**
 * Several values at once (checkbox behaviour). `allValue` is the tab that means "everything": it is
 * active while nothing is picked, and clicking it clears the selection.
 */
interface MultiSelect<TValue extends string> extends FilterTabsBase<TValue> {
  isMultiSelect: true;
  value: TValue[];
  onChange: (value: TValue[]) => void;
  allValue?: TValue;
}

/** One value or none: clicking the active tab again clears it (null). E.g. a chart legend that focuses a part. */
interface Clearable<TValue extends string> extends FilterTabsBase<TValue> {
  isMultiSelect?: false;
  clearable: true;
  value: TValue | null;
  onChange: (value: TValue | null) => void;
}

export type FilterTabsProps<TValue extends string> =
  SingleSelect<TValue> | MultiSelect<TValue> | Clearable<TValue>;

const toneStyle = (tone: ChipTone | undefined) =>
  tone
    ? ({ "--tone": `var(--filter-tab-${tone})` } as CSSProperties)
    : undefined;

/** Dot (or ✓ when picked in multi-select) + label + count. */
function TabContent({
  tab,
  checked,
}: {
  tab: FilterTab<string>;
  checked?: boolean;
}) {
  return (
    <>
      {checked ? (
        <Check size={12} strokeWidth={3} className={styles.tick} aria-hidden />
      ) : (
        tab.tone && <i aria-hidden />
      )}
      {tab.label}
      {tab.count !== undefined && <span>{formatCount(tab.count)}</span>}
    </>
  );
}

/**
 * Tabs for filtering a list: dot + label + count. Single-select (default) or `isMultiSelect` (pick several;
 * "All" clears, or untick each one). Three looks (`variant`); extra tabs go into "More ▾" (`maxVisible`).
 */
export function FilterTabs<TValue extends string>(
  props: FilterTabsProps<TValue>,
) {
  const {
    tabs,
    ariaLabel,
    variant = "normal",
    maxVisible = FILTER_TABS_MAX_VISIBLE,
    className,
  } = props;
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);

  const multi = props.isMultiSelect === true;
  const picked: TValue[] = props.isMultiSelect
    ? props.value
    : props.value === null
      ? []
      : [props.value];
  const allValue = props.isMultiSelect ? props.allValue : undefined;
  const isActive = (v: TValue) =>
    multi && v === allValue ? picked.length === 0 : picked.includes(v);
  const select = (v: TValue) => {
    if (props.isMultiSelect) {
      if (v === allValue) return props.onChange([]);
      props.onChange(
        picked.includes(v) ? picked.filter((p) => p !== v) : [...picked, v],
      );
    } else if (props.clearable) props.onChange(picked.includes(v) ? null : v);
    else props.onChange(v);
  };

  const limit =
    maxVisible && tabs.length > maxVisible ? maxVisible : tabs.length;
  const shown = tabs.slice(0, limit);
  const hidden = tabs.slice(limit);
  const hiddenPicked = hidden.filter((t) => isActive(t.value));
  // Single-select: the hidden active tab takes the "More" place, so the filter in use is always visible.
  const singleHidden = !multi ? hiddenPicked[0] : undefined;

  return (
    <div
      className={cx(styles.root, className)}
      data-variant={variant}
      data-multi={multi || undefined}
      data-active={picked.length > 0 || undefined}
      role="group"
      aria-label={ariaLabel}
    >
      {shown.map((tab) => {
        const active = isActive(tab.value);
        return (
          <button
            key={tab.value}
            type="button"
            className={styles.tab}
            data-tone={tab.tone}
            aria-pressed={active}
            onClick={() => select(tab.value)}
            style={toneStyle(tab.tone)}
            // Inside a chart that clears its focus on outside clicks, a tab click keeps it.
            {...{ [FOCUS_KEEP_ATTR]: true }}
          >
            <TabContent
              tab={tab}
              checked={multi && active && tab.value !== allValue}
            />
          </button>
        );
      })}

      {hidden.length > 0 && (
        <>
          <button
            ref={moreRef}
            type="button"
            className={cx(styles.tab, styles.more)}
            data-tone={singleHidden?.tone}
            aria-pressed={hiddenPicked.length > 0}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label={
              singleHidden
                ? undefined
                : FILTER_TABS_TEXT.moreLabel(hidden.length)
            }
            onClick={() => setOpen((o) => !o)}
            style={toneStyle(singleHidden?.tone)}
          >
            {singleHidden ? (
              <TabContent tab={singleHidden} />
            ) : (
              <>
                {FILTER_TABS_TEXT.more}
                <span>
                  {multi && hiddenPicked.length
                    ? FILTER_TABS_TEXT.morePicked(hiddenPicked.length)
                    : hidden.length}
                </span>
              </>
            )}
            <ChevronDown
              size={14}
              className={styles.chevron}
              data-open={open || undefined}
              aria-hidden
            />
          </button>
          <Popover
            open={open}
            onClose={() => setOpen(false)}
            anchorRef={moreRef}
            ariaLabel={FILTER_TABS_TEXT.more}
            role="menu"
            width={230}
          >
            <ul className={styles.menu}>
              {hidden.map((tab) => {
                const active = isActive(tab.value);
                return (
                  <li key={tab.value}>
                    <button
                      type="button"
                      role={multi ? "menuitemcheckbox" : "menuitemradio"}
                      aria-checked={active}
                      className={styles.menuItem}
                      style={toneStyle(tab.tone)}
                      onClick={() => {
                        select(tab.value);
                        // Multi-select stays open, so several can be ticked in one go.
                        if (!multi) setOpen(false);
                      }}
                    >
                      {multi && (
                        <b className={styles.box} aria-hidden>
                          {active && <Check size={11} strokeWidth={3} />}
                        </b>
                      )}
                      <TabContent tab={tab} />
                      {!multi && active && (
                        <Check size={14} className={styles.check} aria-hidden />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Popover>
        </>
      )}
    </div>
  );
}
