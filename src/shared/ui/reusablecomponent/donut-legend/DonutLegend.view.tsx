import { useRef, useState } from "react";
import { FOCUS_KEEP_ATTR, cx, useClearOnClickAway } from "@/shared/lib";
import { RingGauge } from "../ring-gauge";
import { TruncatedText } from "../truncated-text";
import { DONUT_LABEL_MAX, DONUT_SIZE } from "./DonutLegend.config";
import type { DonutLegendItem, DonutLegendProps } from "./DonutLegend.types";
import styles from "./DonutLegend.module.scss";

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
  className,
}: DonutLegendProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  // A click anywhere but a slice or a line clears the focus.
  useClearOnClickAway(root, selected !== null, () => setSelected(null));
  if (items.length === 0)
    return emptyText ? <p className={styles.empty}>{emptyText}</p> : null;

  const sorted = [...items].sort((a, b) => b.value - a.value);
  const palette = tones ?? [];
  const toneOf = (i: number) => palette[i % palette.length] ?? "neutral";
  const total = sorted.reduce((n, i) => n + i.value, 0);
  const focused = sorted.find((i) => i.id === selected);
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
        selected={selected}
        onSelect={setSelected}
        segments={sorted.map((item, i) => ({
          id: item.id,
          label: item.label,
          value: item.value,
          tone: toneOf(i),
        }))}
        center={focused ? focused.valueText : totalText}
        badge={focused ? percent(focused.value, total) : undefined}
        caption={focused ? shareCaption : totalCaption}
      />
      <ul className={styles.list} aria-label={ariaLabel}>
        {sorted.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              className={styles.item}
              data-tone={toneOf(i)}
              data-selected={item.id === selected || undefined}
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
