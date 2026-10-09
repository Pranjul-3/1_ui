import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import { Chip } from "@/shared/ui/reusablecomponent";
import { CAMPAIGN_STATUS_TONES } from "@/entities/campaign";
import {
  ChannelBadge,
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
    <li
      className={styles.row}
      data-tone={tone}
      data-selected={p.selected || undefined}
    >
      <ChannelBadge view={p.view} />
      <div className={styles.main}>
        <NameButton {...p} />
        <When view={p.view} />
      </div>
      <Chip
        size="sm"
        tone={tone}
        label={T.statuses[p.view.status]}
        className={styles.status}
      />
      <LineActions view={p.view} onAction={p.onAction} busy={p.busy} />
    </li>
  );
}
