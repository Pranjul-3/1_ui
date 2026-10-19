import { useRef, useState, type ReactNode } from "react";
import { CheckCheck, Clock, Eye, Inbox, Send, XCircle } from "lucide-react";
import { CAMPAIGN_REPORT_TEXT as T } from "@/shared/config/constants";
import {
  FunnelBars,
  RingGauge,
  StatTile,
  type ChipTone,
} from "@/shared/ui/reusablecomponent";
import { formatCount, formatPercent, useClearOnClickAway } from "@/shared/lib";
import type { ReportTotals } from "./CampaignReportPage.hook";
import { DELIVERY_RING_SIZE } from "./campaignReport.config";
import styles from "./DeliveryOverview.module.scss";

type Stat =
  "received" | "submitted" | "delivered" | "read" | "failed" | "awaited";

const S = T.stats;

/** Ring slices: what happened to every submitted message. */
const SLICES: { id: string; label: string; tone: ChipTone }[] = [
  { id: "read", label: T.segments.read, tone: "teal" },
  { id: "unread", label: T.segments.unread, tone: "success" },
  { id: "failed", label: T.segments.failed, tone: "danger" },
  { id: "awaited", label: T.segments.awaited, tone: "warning" },
];

/** Which slices light up for a focused tile. */
const SLICES_OF: Record<Stat, string[]> = {
  received: SLICES.map((s) => s.id),
  submitted: SLICES.map((s) => s.id),
  delivered: ["read", "unread"],
  read: ["read"],
  failed: ["failed"],
  awaited: ["awaited"],
};

/**
 * Delivery at a glance: a big ring (what happened to the submitted messages), the six numbers and the
 * funnel — linked. Click a tile, a slice or a bar: it lights up everywhere, the rest fades, the ring's
 * middle shows it. A click anywhere else clears.
 */
export function DeliveryOverview({
  totals: t,
  loading,
}: {
  totals: ReportTotals;
  loading: boolean;
}) {
  const [focus, setFocus] = useState<Stat | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useClearOnClickAway(root, focus !== null, () => setFocus(null));
  const toggle = (s: Stat) => setFocus((f) => (f === s ? null : s));

  const tiles: {
    id: Stat;
    icon: ReactNode;
    tone: ChipTone;
    base: number;
    shareOf: keyof typeof T.shareOf;
    hint: (pct: string) => string;
  }[] = [
    {
      id: "received",
      icon: <Inbox size={14} />,
      tone: "neutral",
      base: 0,
      shareOf: "received",
      hint: () => "",
    },
    {
      id: "submitted",
      icon: <Send size={14} />,
      tone: "info",
      base: t.received,
      shareOf: "received",
      hint: T.ofReceived,
    },
    {
      id: "delivered",
      icon: <CheckCheck size={14} />,
      tone: "success",
      base: t.submitted,
      shareOf: "submitted",
      hint: T.ofSubmitted,
    },
    {
      id: "read",
      icon: <Eye size={14} />,
      tone: "teal",
      base: t.delivered,
      shareOf: "delivered",
      hint: T.ofDelivered,
    },
    {
      id: "failed",
      icon: <XCircle size={14} />,
      tone: "danger",
      base: t.submitted,
      shareOf: "submitted",
      hint: T.ofSubmitted,
    },
    {
      id: "awaited",
      icon: <Clock size={14} />,
      tone: "warning",
      base: t.submitted,
      shareOf: "submitted",
      hint: T.ofSubmitted,
    },
  ];
  const unread = Math.max(0, t.delivered - t.read);

  // The ring's middle: the delivery rate, or the focused number and its share.
  const focusedTile = tiles.find((x) => x.id === focus);
  const center = focusedTile
    ? formatCount(t[focusedTile.id])
    : formatPercent(t.delivered, t.submitted);
  // Focused: the number, its share in a pill, and what it is a share of.
  const badge =
    focusedTile && focusedTile.base
      ? formatPercent(t[focusedTile.id], focusedTile.base)
      : undefined;
  const caption = focusedTile
    ? focusedTile.base
      ? T.shareOf[focusedTile.shareOf]
      : S[focusedTile.id]
    : T.deliveredCaption;

  return (
    <div className={styles.root} ref={root}>
      <div className={styles.top}>
        <div className={styles.hero}>
          <RingGauge
            size={DELIVERY_RING_SIZE}
            thickness={16}
            active={false}
            ariaLabel={T.delivery}
            selected={focus ? SLICES_OF[focus] : null}
            // A slice focuses its tile ("unread" = part of delivered).
            onSelect={(id) =>
              setFocus(
                id === null
                  ? null
                  : id === "unread"
                    ? "delivered"
                    : (id as Stat),
              )
            }
            center={loading ? "—" : center}
            badge={badge}
            caption={caption}
            segments={SLICES.map((s) => ({
              ...s,
              value: s.id === "unread" ? unread : t[s.id as Stat],
            }))}
          />
        </div>
        <div className={styles.tiles}>
          {tiles.map((x) => (
            <StatTile
              key={x.id}
              loading={loading}
              label={S[x.id]}
              tone={x.tone}
              icon={x.icon}
              value={formatCount(t[x.id])}
              hint={x.base ? x.hint(formatPercent(t[x.id], x.base)) : undefined}
              onClick={() => toggle(x.id)}
              selected={focus === x.id}
              dimmed={focus !== null && focus !== x.id}
            />
          ))}
        </div>
      </div>

      {!loading && (
        <div className={styles.funnel}>
          <h4 className={styles.subheading}>{T.funnel}</h4>
          <FunnelBars
            ariaLabel={T.funnel}
            selected={focus ? [focus] : []}
            onSelect={(id) => setFocus(id as Stat | null)}
            bars={(["received", "submitted", "delivered", "read"] as const).map(
              (id) => ({
                id,
                label: S[id],
                value: t[id],
                tone: tiles.find((x) => x.id === id)?.tone ?? "neutral",
                valueText: formatCount(t[id]),
                badge:
                  id === "received"
                    ? undefined
                    : formatPercent(t[id], t.received),
              }),
            )}
          />
        </div>
      )}
    </div>
  );
}
