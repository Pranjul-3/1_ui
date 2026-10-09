import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Chip, IconBadge, StatusRow } from "@/shared/ui/reusablecomponent";
import { channelLook } from "@/entities/channel";
import { CAMPAIGN_STATUS_TONES } from "@/entities/campaign";
import {
  LineActions,
  NameButton,
  When,
  type LineProps,
} from "./CampaignRowParts";
import styles from "./CampaignPage.module.scss";

/** A campaign line: status rail, channel, name (+ icons) and its start, status, actions. */
export function CampaignRow(p: LineProps) {
  const tone = CAMPAIGN_STATUS_TONES[p.view.status];
  return (
    <StatusRow
      className={styles.row}
      tone={tone}
      selected={p.selected}
      fresh={p.fresh}
      data-campaign-id={p.view.id}
    >
      <IconBadge
        icon={channelLook(p.view.channel)?.icon ?? T.noValue}
        tone={channelLook(p.view.channel)?.tone}
        tooltip={p.view.channel ? T.channels[p.view.channel] : undefined}
      />
      <div className={styles.main}>
        <NameButton {...p} />
        <When view={p.view} />
        {p.leftFilter && (
          <div className={styles.leftFilter}>
            {T.leftFilter(T.statuses[p.view.status])}
          </div>
        )}
      </div>
      <span className={styles.statusCell}>
        {/* Keyed by status: a new status re-mounts the chip, which plays a short highlight. */}
        <Chip
          key={p.view.status}
          size="sm"
          tone={tone}
          label={T.statuses[p.view.status]}
          className={cx(styles.status, p.changed && styles.statusChanged)}
        />
        {p.changed && (
          <span
            className={styles.changedDot}
            role="img"
            aria-label={T.statusChanged}
            title={T.statusChanged}
          />
        )}
      </span>
      <LineActions view={p.view} onAction={p.onAction} busy={p.busy} />
    </StatusRow>
  );
}
