import { FileText } from "lucide-react";
import {
  BUTTON_TEXT,
  CAMPAIGN_LIST_TEXT as T,
} from "@/shared/config/constants";
import {
  Button,
  Chip,
  DetailsList,
  IconBadge,
  SidePanel,
  SidePanelSection,
  isTruncated,
  truncateText,
} from "@/shared/ui/reusablecomponent";
import {
  CAMPAIGN_STATUS_TONES,
  campaignActionsFor,
  type CampaignAction,
} from "@/entities/campaign";
import type { CampaignDetail } from "@/shared/api/campaign";
import { channelLook } from "@/entities/channel";
import { ACTION_META } from "./campaignActions";
import { REASON_MAX_CHARS } from "./campaignList.config";
import { detailsOf, filesOf, type CampaignRowView } from "./rowView";
import styles from "./CampaignPage.module.scss";

/**
 * The selected campaign beside the list (shared SidePanel): who / what / when (shared DetailsList), its
 * files, and every action its status allows. On phones it slides over the list from the right.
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
  const actions = campaignActionsFor(view.row.campaign_status);

  return (
    <SidePanel
      ariaLabel={T.details.title}
      title={view.title}
      tone={tone}
      icon={
        <IconBadge
          icon={channelLook(view.channel)?.icon ?? T.noValue}
          tone={channelLook(view.channel)?.tone}
        />
      }
      badge={<Chip size="sm" tone={tone} label={T.statuses[view.status]} />}
      onClose={onClose}
      closeLabel={T.details.close}
      actionsLabel={T.details.actions}
      // Every action of this status, as one row of buttons.
      actions={actions.map((a) => (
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
    >
      <SidePanelSection title={T.details.facts}>
        {/* The reason is cut after 25 characters, other values after 20 (full text in a tooltip). */}
        <DetailsList
          items={details.map(([label, value, alert]) => ({
            label,
            value,
            alert: !!alert,
            max: alert ? REASON_MAX_CHARS : undefined,
          }))}
        />
      </SidePanelSection>
      {files.length > 0 && (
        <SidePanelSection title={T.details.files}>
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
        </SidePanelSection>
      )}
    </SidePanel>
  );
}
