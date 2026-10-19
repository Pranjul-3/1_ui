import { MOCK_CAMPAIGN_TEXT } from "@/shared/config/constants";
import { registerMock } from "../core";
import {
  CAMPAIGN_BATCH_STATUS_ENDPOINT,
  CAMPAIGN_REPORT_ENDPOINT,
  type ReportCardSummary,
} from "../campaign-report";

const T = MOCK_CAMPAIGN_TEXT.report;

/** Same text → same number, so a campaign always shows the same report. */
const seed = (text: string) =>
  [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Each call moves a few awaited messages on (a running campaign looks live). */
let ticks = 0;

function summary(key: string, share: number): ReportCardSummary {
  const h = seed(key);
  const received = Math.round((4000 + (h % 8000)) * share);
  const submitted = Math.round(received * (0.96 + (h % 3) / 100));
  const failed = Math.round(submitted * (0.02 + (h % 4) / 100));
  const awaitedAtStart = Math.round(submitted * 0.08);
  const awaited = Math.max(
    0,
    awaitedAtStart - ticks * Math.round(submitted * 0.01),
  );
  const delivered = submitted - failed - awaited;
  const read = Math.round(delivered * (0.55 + (h % 25) / 100));
  return {
    received,
    submitted,
    delivered,
    read,
    failed,
    awaited,
    url_click: T.urls.map((url, i) => {
      // Fewer clicks down the list, like real campaigns (the top link gets most).
      const total = Math.round((read * 0.14) / (i + 1));
      return {
        long_url_name: url,
        total_url_click_count: total,
        unique_url_click_count: Math.round(total * 0.8),
      };
    }),
    button_clicks: T.buttons.map((text, i) => ({
      button_text: text,
      count: Math.round((read * 0.15) / (i + 1) ** 0.9),
    })),
  };
}

/** Demo: some campaigns have 3 batches, others 16 (to show a long timeline). */
const batchCount = (campaignId: string) => (seed(campaignId) % 2 ? 16 : 3);

/** Batch index (0-based) → its share of the campaign; later batches of a long run are still waiting. */
function batchShare(campaignId: string, index: number) {
  const n = batchCount(campaignId);
  const running = n > 3 ? Math.floor(n * 0.6) : n - 1;
  if (index > running) return { share: 0, status: "scheduled" };
  const share = (1 / n) * (0.85 + ((index * 7) % 30) / 100);
  return { share, status: index === running ? "running" : "completed" };
}

registerMock(CAMPAIGN_REPORT_ENDPOINT, ({ body }) => {
  const name = body.campaign_name.join(",");
  const batch = body.campaign_instance_id[0];
  // Only the whole-campaign call moves time on (one per refresh, not one per batch).
  if (!batch) {
    ticks += 1;
    return { card_summary: summary(name, 1) };
  }
  const [campaignId, n] = batch.split("_b");
  return {
    card_summary: summary(
      `${name}#${n}`,
      batchShare(campaignId ?? "", Number(n) - 1).share,
    ),
  };
});

registerMock(CAMPAIGN_BATCH_STATUS_ENDPOINT, ({ params }) => ({
  batches: Array.from({ length: batchCount(params.campaignId) }, (_, i) => ({
    batch_id: `${params.campaignId}_b${i + 1}`,
    batch_name: T.batchName(i + 1),
    status: batchShare(params.campaignId, i).status,
  })),
}));
