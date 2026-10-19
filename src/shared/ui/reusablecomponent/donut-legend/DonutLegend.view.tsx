import { useRef, useState } from "react";
import { DONUT_LEGEND_TEXT } from "@/shared/config/constants";
import {
  FOCUS_KEEP_ATTR,
  cx,
  formatCount,
  useClearOnClickAway,
} from "@/shared/lib";
import { RingGauge } from "../ring-gauge";
import { TruncatedText } from "../truncated-text";
import {
  DONUT_LABEL_MAX,
  DONUT_MAX_ITEMS,
  DONUT_SIZE,
} from "./DonutLegend.config";
import type { DonutLegendItem, DonutLegendProps } from "./DonutLegend.types";
import styles from "./DonutLegend.module.scss";

const OTHER_ID = "__other";

const DEFAULT_TONES: DonutLegendProps["tones"] = [
  "purple",
  "cyan",
  "pink",
  "lime",
  "indigo",
  "brown",
  "rose",
  "teal",
];

/** A focused item's parts: one split bar, then a number-over-label block per part. */
function Breakdown({
  parts,
}: {
  parts: NonNullable<DonutLegendItem["breakdown"]>;
}) {
  const whole = parts.reduce((n, p) => n + p.value, 0);
  return (
    <span className={styles.breakdown}>
      <span className={styles.split} aria-hidden>
        {parts.map((p, i) => (
          <span
            key={p.label}
            data-part={i}
            style={{ flexGrow: whole ? p.value : 1 }}
          />
        ))}
      </span>
      <span className={styles.parts}>
        {parts.map((p, i) => (
          <span key={p.label} className={styles.part} data-part={i}>
            <strong>{p.valueText}</strong>
            <small>{p.label}</small>
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * A donut with its list beside it, linked both ways: click a slice or a line and that item lights up in
 * both (everything else fades), and the middle of the donut shows its numbers. Click it again to clear.
 */
export function DonutLegend({
  items,
  ariaLabel,
  totalText,
  totalCaption,
  percent,
  shareCaption,
  tones = DEFAULT_TONES,
  labelMax = DONUT_LABEL_MAX,
  labelCut = "end",
  emptyText,
  size = DONUT_SIZE,
  maxItems = DONUT_MAX_ITEMS,
  className,
}: DonutLegendProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  // A click anywhere but a slice or a line clears the focus.
  useClearOnClickAway(root, selected !== null, () => setSelected(null));
  if (items.length === 0)
    return emptyText ? <p className={styles.empty}>{emptyText}</p> : null;

  // Every item is in the list (it scrolls). The donut shows the top few in colour and the rest as one grey
  // "Other" slice, so the colours never repeat; a row past the top few is grey and lights up that slice.
  const ranked = [...items].sort((a, b) => b.value - a.value);
  const rest = ranked.slice(maxItems);
  const restTotal = rest.reduce((n, i) => n + i.value, 0);
  const grouped = rest.length > 1;
  const isTail = (id: string) => grouped && rest.some((r) => r.id === id);
  const other = {
    id: OTHER_ID,
    label: DONUT_LEGEND_TEXT.other(rest.length),
    value: restTotal,
    valueText: formatCount(restTotal),
  };
  const slices = grouped ? [...ranked.slice(0, maxItems), other] : ranked;
  const palette = tones ?? [];
  const toneOf = (index: number, id: string) =>
    id === OTHER_ID || isTail(id)
      ? "neutral"
      : (palette[index % palette.length] ?? "neutral");
  const total = ranked.reduce((n, i) => n + i.value, 0);
  const focused =
    selected === OTHER_ID ? other : ranked.find((i) => i.id === selected);
  const ringSelected = selected && isTail(selected) ? OTHER_ID : selected;
  const toggle = (id: string) => setSelected((s) => (s === id ? null : id));

  return (
    <div
      ref={root}
      className={cx(styles.root, className)}
      data-focused={focused ? true : undefined}
    >
      <RingGauge
        size={size}
        thickness={Math.round(size / 9)}
        ariaLabel={ariaLabel}
        selected={ringSelected}
        onSelect={setSelected}
        segments={slices.map((item, i) => ({
          id: item.id,
          label: item.label,
          value: item.value,
          tone: toneOf(i, item.id),
        }))}
        center={focused ? focused.valueText : totalText}
        badge={focused ? percent(focused.value, total) : undefined}
        caption={focused ? shareCaption : totalCaption}
      />
      {/* As tall as the donut; longer lists scroll. */}
      <ul
        className={styles.list}
        aria-label={ariaLabel}
        style={{ maxHeight: size }}
      >
        {ranked.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              className={styles.item}
              data-tone={toneOf(i, item.id)}
              data-selected={
                item.id === selected ||
                (selected === OTHER_ID && isTail(item.id)) ||
                undefined
              }
              aria-pressed={item.id === selected}
              {...{ [FOCUS_KEEP_ATTR]: true }}
              onClick={() => toggle(item.id)}
            >
              <span className={styles.dot} aria-hidden />
              <span className={styles.label}>
                <TruncatedText
                  text={item.label}
                  max={labelMax}
                  mode={labelCut}
                />
              </span>
              <span className={styles.value}>{item.valueText}</span>
              {item.id === selected && item.breakdown && (
                <Breakdown parts={item.breakdown} />
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
