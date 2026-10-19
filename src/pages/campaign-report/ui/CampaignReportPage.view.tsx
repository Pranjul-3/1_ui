import { ArrowLeft, Link2, MousePointerClick } from "lucide-react";
import {
  CAMPAIGN_LIST_TEXT as L,
  CAMPAIGN_REPORT_TEXT as T,
} from "@/shared/config/constants";
import {
  Button,
  Chip,
  IconBadge,
  LiveStatus,
  DonutLegend,
  SkeletonList,
  StatTile,
  TitleBar,
} from "@/shared/ui/reusablecomponent";
import { formatCount, formatPercent } from "@/shared/lib";
import { CAMPAIGN_STATUS_TONES } from "@/entities/campaign";
import { channelLook } from "@/entities/channel";
import { useCampaignReportPage } from "./CampaignReportPage.hook";
import { BatchTimeline } from "./BatchTimeline";
import { DeliveryOverview } from "./DeliveryOverview";
import { LINK_MAX_CHARS } from "./campaignReport.config";
import styles from "./CampaignReportPage.module.scss";

const S = T.stats;

/**
 * One campaign's report: delivery tiles + funnel, engagement (tiles, top links, buttons), and the batches
 * as a timeline. Live while the campaign runs.
 */
export function CampaignReportPage() {
  const p = useCampaignReportPage();
  const t = p.totals;
  const tone = CAMPAIGN_STATUS_TONES[p.status];
  const look = channelLook(p.channel);
  const loading = p.campaignLoading || p.loading;

  const header = (
    <TitleBar
      leading={
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowLeft size={16} />}
          onClick={p.back}
          aria-label={T.back}
        />
      }
      title={
        <span className={styles.title}>
          {look && <IconBadge size="sm" icon={look.icon} tone={look.tone} />}
          {p.title}
          {p.title && (
            <Chip size="sm" tone={tone} label={L.statuses[p.status]} />
          )}
        </span>
      }
      subtitle={p.subtitle}
      actions={
        p.hasReport && (
          <LiveStatus
            state={p.liveState}
            label={p.liveText}
            tooltip={T.live.tooltip}
          />
        )
      }
    />
  );

  if (p.notFound || (!p.campaignLoading && !p.campaignFailed && !p.hasReport))
    return (
      <div className={styles.root}>
        {header}
        <div className={styles.message}>
          {p.notFound ? T.notFound : T.noReport}
        </div>
      </div>
    );

  if (p.campaignFailed)
    return (
      <div className={styles.root}>
        {header}
        <div className={styles.message}>
          {T.loadFailed}
          <Button variant="outline" size="sm" onClick={p.retryCampaign}>
            {T.retry}
          </Button>
        </div>
      </div>
    );

  if (p.loadFailed)
    return (
      <div className={styles.root}>
        {header}
        <div className={styles.message}>
          {T.loadFailed}
          <Button variant="outline" size="sm" onClick={p.retry}>
            {T.retry}
          </Button>
        </div>
      </div>
    );

  return (
    <div className={styles.root}>
      {header}

      <section className={styles.card}>
        <h3 className={styles.heading}>{T.delivery}</h3>
        <DeliveryOverview totals={t} loading={loading} />
      </section>

      {/* Engagement: the two totals on the left, then which links and buttons people clicked. */}
      <section className={styles.card}>
        <h3 className={styles.heading}>{T.engagement}</h3>
        <div className={styles.engagement}>
          <div className={styles.engagementTiles}>
            <StatTile
              loading={loading}
              label={S.buttonClicks}
              tone="purple"
              icon={<MousePointerClick size={14} />}
              value={formatCount(t.buttonClicks)}
              hint={T.ofSubmitted(formatPercent(t.buttonClicks, t.submitted))}
            />
            <StatTile
              loading={loading}
              label={S.urlClicks}
              tone="indigo"
              icon={<Link2 size={14} />}
              value={formatCount(t.urlClicks)}
              hint={T.uniqueClicks(formatCount(t.uniqueUrlClicks))}
            />
          </div>

          <div className={styles.panel}>
            <h4 className={styles.subheading}>
              <Link2 size={14} aria-hidden /> {T.links}
            </h4>
            {loading ? (
              <SkeletonList rows={2} rowHeight={36} />
            ) : (
              <DonutLegend
                ariaLabel={T.links}
                tones={["indigo", "cyan", "pink", "lime", "brown", "rose"]}
                labelMax={LINK_MAX_CHARS}
                labelCut="middle"
                emptyText={T.empty.urls}
                totalText={formatCount(t.urlClicks)}
                totalCaption={T.totalClicks}
                percent={formatPercent}
                shareCaption={T.ofClicks}
                items={p.urls.map((u, i) => ({
                  // The index too: the API may repeat a link.
                  id: `${i}-${u.long_url_name}`,
                  label: u.long_url_name,
                  value: u.total_url_click_count,
                  valueText: formatCount(u.total_url_click_count),
                  breakdown: [
                    {
                      label: T.uniquePeople,
                      value: u.unique_url_click_count,
                      valueText: formatCount(u.unique_url_click_count),
                    },
                    {
                      label: T.repeatClicks,
                      value: Math.max(
                        0,
                        u.total_url_click_count - u.unique_url_click_count,
                      ),
                      valueText: formatCount(
                        Math.max(
                          0,
                          u.total_url_click_count - u.unique_url_click_count,
                        ),
                      ),
                    },
                  ],
                }))}
              />
            )}
          </div>

          <div className={styles.panel}>
            <h4 className={styles.subheading}>
              <MousePointerClick size={14} aria-hidden /> {T.buttons}
            </h4>
            {loading ? (
              <SkeletonList rows={3} rowHeight={28} />
            ) : (
              <DonutLegend
                ariaLabel={T.buttons}
                tones={["purple", "pink", "cyan", "lime", "brown", "rose"]}
                emptyText={T.empty.buttons}
                totalText={formatCount(t.buttonClicks)}
                totalCaption={T.totalClicks}
                percent={formatPercent}
                shareCaption={T.ofClicks}
                items={p.buttons.map((b, i) => ({
                  // The index too: two cards can have the same button text.
                  id: `${i}-${b.button_text}`,
                  label: b.button_text,
                  value: b.count,
                  valueText: formatCount(b.count),
                }))}
              />
            )}
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.heading}>{T.batches}</h3>
        {p.batchesLoading ? (
          <SkeletonList rows={2} rowHeight={88} />
        ) : p.batchLines.length === 0 ? (
          <p className={styles.empty}>{T.empty.batches}</p>
        ) : (
          <BatchTimeline batches={p.batchLines} />
        )}
      </section>
    </div>
  );
}
