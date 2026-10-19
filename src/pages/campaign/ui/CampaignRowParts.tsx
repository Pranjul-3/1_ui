import { BarChart3, CircleAlert, LayoutTemplate, Users } from "lucide-react";
import {
  BUTTON_TEXT,
  CAMPAIGN_LIST_TEXT as T,
} from "@/shared/config/constants";
import {
  Button,
  ButtonGroup,
  RowActions,
  Tooltip,
  TruncatedText,
} from "@/shared/ui/reusablecomponent";
import { campaignActionsFor, type CampaignAction } from "@/entities/campaign";
import type { CampaignDetail } from "@/shared/api/campaign";
import { ACTION_META, INLINE_ACTIONS } from "./campaignActions";
import type { CampaignRowView } from "./rowView";
import styles from "./CampaignPage.module.scss";

// Pieces of a campaign line: the name (selects the line), the start, the actions.

export interface LineProps {
  view: CampaignRowView;
  selected: boolean;
  onSelect: () => void;
  onAction: (action: CampaignAction, row: CampaignDetail) => void;
  /** An action of this campaign is still running: the others wait. */
  busy?: boolean;
  /** Its status changed since it was shown (a dot until its details are opened). */
  changed?: boolean;
  /** It no longer matches the status filter (kept in place, with a note). */
  leftFilter?: boolean;
  /** Just brought in by "Show" (a short highlight). */
  fresh?: boolean;
}

/**
 * The name (cut at 20 characters, full on hover) selects the line; beside it quiet icons: recipient count
 * and template (tooltips), and a shortcut to the report when the campaign has one.
 */
export function NameButton({
  view,
  selected,
  onSelect,
  onAction,
}: Pick<LineProps, "view" | "selected" | "onSelect" | "onAction">) {
  return (
    <span className={styles.nameLine}>
      <button
        type="button"
        className={styles.name}
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={T.details.open(view.title)}
      >
        <span className={styles.nameText}>
          <TruncatedText text={view.title} />
        </span>
      </button>
      <Tooltip
        content={
          view.recipients !== null
            ? T.recipientsTip(view.recipients)
            : T.noRecipients
        }
      >
        <span
          className={styles.hint}
          aria-label={
            view.recipients !== null
              ? T.recipientsTip(view.recipients)
              : T.noRecipients
          }
        >
          <Users size={13} />
        </span>
      </Tooltip>
      {view.template && (
        <Tooltip content={T.templateTip(view.template)}>
          <span
            className={styles.hint}
            aria-label={T.templateTip(view.template)}
          >
            <LayoutTemplate size={13} />
          </span>
        </Tooltip>
      )}
      {/* Straight to the report (only campaigns that sent something have one). */}
      {campaignActionsFor(view.row.campaign_status).includes("report") && (
        <Tooltip content={T.openReport}>
          <button
            type="button"
            className={styles.hint}
            aria-label={T.openReport}
            onClick={() => onAction("report", view.row)}
          >
            <BarChart3 size={13} />
          </button>
        </Tooltip>
      )}
      {/* Why it stopped / failed / was cancelled — for any status that has a reason. */}
      {view.reason && (
        <Tooltip content={T.reasonTip(view.reason)}>
          <span
            className={styles.reasonHint}
            aria-label={T.reasonTip(view.reason)}
          >
            <CircleAlert size={13} />
          </span>
        </Tooltip>
      )}
    </span>
  );
}

/** The one fact under the name: the start, worded for the status. */
export function When({ view }: { view: CampaignRowView }) {
  return view.when ? <div className={styles.meta}>{view.when}</div> : null;
}

/**
 * The actions the status allows as one grouped control with separators: two safe ones as buttons, then
 * ⋯ with the rest (every destructive one is in ⋯).
 */
export function LineActions({
  view,
  onAction,
  busy = false,
}: Pick<LineProps, "view" | "onAction" | "busy">) {
  const actions = campaignActionsFor(view.row.campaign_status);
  const inline = actions
    .filter((a) => !ACTION_META[a].danger)
    .slice(0, INLINE_ACTIONS);
  const menu = actions.filter((a) => !inline.includes(a));
  return (
    <ButtonGroup
      ariaLabel={T.actionsFor(view.title)}
      className={styles.actions}
    >
      {inline.map((a) => (
        <Button
          key={a}
          variant="ghost"
          size="sm"
          icon={ACTION_META[a].icon}
          onClick={() => onAction(a, view.row)}
          aria-label={ACTION_META[a].label}
          disabled={busy}
          disabledReason={BUTTON_TEXT.busy}
        >
          <span className={styles.actionLabel}>{ACTION_META[a].label}</span>
        </Button>
      ))}
      {menu.length > 0 && (
        <RowActions
          record={view.row}
          disabled={busy}
          disabledReason={BUTTON_TEXT.busy}
          actions={menu.map((a) => ({
            key: a,
            label: ACTION_META[a].label,
            icon: ACTION_META[a].icon,
            tone: ACTION_META[a].danger ? "danger" : "default",
            onSelect: (row: CampaignDetail) => onAction(a, row),
          }))}
        />
      )}
    </ButtonGroup>
  );
}
