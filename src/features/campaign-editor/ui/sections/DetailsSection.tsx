import { Check, MessageCircle, MessagesSquare } from "lucide-react";
import {
  CAMPAIGN_CHANNEL_LABELS,
  CAMPAIGN_EDITOR_TEXT as T,
  CAMPAIGN_VALIDATION_TEXT as V,
} from "@/shared/config/constants";
import type { CampaignChannelKey } from "@/shared/api/campaign";
import { campaignDraftActions as A } from "@/shared/slices";
import {
  SegmentedControl,
  TextField,
  Tooltip,
} from "@/shared/ui/reusablecomponent";
import { CAMPAIGN_CHANNELS } from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import styles from "../CampaignEditor.module.scss";

const CHANNEL_ICONS = {
  whatsapp: <MessageCircle size={16} />,
  rcs: <MessagesSquare size={16} />,
};

/** Title (with Check) and channel, full width, above the numbered sections (warcs channelTitleGrp). */
export function DetailsSection({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, dispatch } = e;
  const issues = e.issuesOf("details");
  // When the name is locked (edit / clone) the whole field already explains it: no second tooltip on Check.
  const checkReason = e.nameLocked
    ? undefined
    : e.titleConfirmed
      ? T.alreadyChecked
      : V.nameShort;

  return (
    <div
      className={styles.titleCard}
      data-invalid={issues.length ? true : undefined}
    >
      <Tooltip content={T.nameLocked} disabled={!e.nameLocked}>
        <TextField
          label={T.name}
          info={T.titleInfo}
          value={draft.title}
          onChange={(title) => dispatch(A.titleChanged(title))}
          onEnter={() => void e.checkTitle()}
          placeholder={T.namePlaceholder}
          disabled={e.nameLocked}
          required
          name="campaign-name"
          error={e.nameError}
          // Filled "Check" button inside the field (warcs).
          action={{
            label: T.check,
            icon: <Check size={14} />,
            variant: "primary",
            // The result is a toast; the button just turns disabled once the title is checked.
            showResult: false,
            onClick: e.checkTitle,
            disabled: !e.canCheckTitle,
            disabledReason: checkReason,
          }}
        />
      </Tooltip>

      <Tooltip content={T.channelLocked} disabled={!e.channelLocked}>
        <div className={styles.stack}>
          <span className={styles.fieldLabel}>
            {T.channel}
            <Tooltip isInfotip ariaLabel={T.channel} content={T.channelInfo} />
          </span>
          {/* Same toggle as the WhatsApp category (Marketing / Utility / Authentication), a size larger. */}
          <SegmentedControl
            ariaLabel={T.channel}
            size="lg"
            fullWidth
            value={draft.channel ?? CAMPAIGN_CHANNELS[0]}
            onChange={(channel: CampaignChannelKey) =>
              !e.channelLocked && dispatch(A.channelChosen(channel))
            }
            options={CAMPAIGN_CHANNELS.map((c) => ({
              value: c,
              label: CAMPAIGN_CHANNEL_LABELS[c],
              icon: CHANNEL_ICONS[c],
            }))}
            className={e.channelLocked ? styles.lockedToggle : undefined}
          />
        </div>
      </Tooltip>

      {issues.length > 0 && (
        <ul className={styles.issues}>
          {issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
