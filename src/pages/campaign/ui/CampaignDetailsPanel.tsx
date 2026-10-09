import { FileText, X } from "lucide-react";
import {
  BUTTON_TEXT,
  CAMPAIGN_LIST_TEXT as T,
} from "@/shared/config/constants";
import {
  Button,
  Chip,
  TruncatedText,
  isTruncated,
  truncateText,
} from "@/shared/ui/reusablecomponent";
import {
  CAMPAIGN_STATUS_TONES,
  campaignActionsFor,
  type CampaignAction,
} from "@/entities/campaign";
import type { CampaignDetail } from "@/shared/api/campaign";
import { ACTION_META } from "./campaignActions";
import { REASON_MAX_CHARS } from "./campaignList.config";
import { CHANNEL_ICONS } from "./CampaignRowParts";
import { detailsOf, filesOf, type CampaignRowView } from "./rowView";
import styles from "./CampaignPage.module.scss";

/**
 * The selected campaign beside the list (a side panel, not under the row): who / what / when, its files,
 * and every action its status allows. On phones it slides over the list from the right.
 */
export function CampaignDetailsPanel({
  view,
  onClose,
  onAction,
  busy = false,
}: {
  view: CampaignRowView;
  onClose: () => void;
  onAction: (action: CampaignAction, row: CampaignDetail) => void;
  /** An action of this campaign is still running: the others wait. */
  busy?: boolean;
}) {
  const tone = CAMPAIGN_STATUS_TONES[view.status];
  const files = filesOf(view.row);
  const details = detailsOf(view.row).filter(([, v]) => v);

  return (
    <aside
      className={styles.panel}
      aria-label={T.details.title}
      data-tone={tone}
    >
      <header className={styles.panelHead}>
        <span
          className={styles.channel}
          data-channel={view.channel ?? undefined}
        >
          {view.channel ? CHANNEL_ICONS[view.channel] : T.noValue}
        </span>
        <div className={styles.panelTitle}>
          <strong>
            <TruncatedText text={view.title} />
          </strong>
          <Chip size="sm" tone={tone} label={T.statuses[view.status]} />
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<X size={16} />}
          aria-label={T.details.close}
          onClick={onClose}
        />
      </header>

      {/* Every action of this status, as one row of buttons. */}
      <section className={styles.panelActions} aria-label={T.details.actions}>
        {campaignActionsFor(view.row.campaign_status).map((a) => (
          <Button
            key={a}
            variant="outline"
            size="sm"
            icon={ACTION_META[a].icon}
            className={ACTION_META[a].danger ? styles.dangerAction : undefined}
            onClick={() => onAction(a, view.row)}
            disabled={busy}
            disabledReason={BUTTON_TEXT.busy}
          >
            {ACTION_META[a].label}
          </Button>
        ))}
      </section>

      <section className={styles.panelBody}>
        <h3>{T.details.facts}</h3>
        <dl>
          {details.map(([label, value, alert]) => (
            <div key={label} data-alert={alert || undefined}>
              <dt>{label}</dt>
              {/* The reason is cut after 25 characters, other values after 20 (full text in a tooltip). */}
              <dd>
                <TruncatedText
                  text={value}
                  max={alert ? REASON_MAX_CHARS : undefined}
                />
              </dd>
            </div>
          ))}
        </dl>
        {files.length > 0 && (
          <>
            <h3>{T.details.files}</h3>
            <div className={styles.files}>
              {files.map((f) => (
                <Chip
                  key={f}
                  size="sm"
                  tone="neutral"
                  icon={<FileText size={11} />}
                  // Long file names are cut; the full name is in the chip's tooltip.
                  label={truncateText(f)}
                  tooltip={isTruncated(f) ? f : undefined}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </aside>
  );
}
