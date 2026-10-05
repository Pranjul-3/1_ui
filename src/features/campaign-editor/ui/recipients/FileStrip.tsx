import type { ReactNode } from "react";
import { Crown, FileSpreadsheet, FileText, Phone, TableProperties, Trash2 } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { campaignDraftActions as A, type CampaignDraftFile } from "@/shared/slices";
import { Button, Dropdown, Tooltip } from "@/shared/ui/reusablecomponent";
import { columnOptions } from "../../lib/columns";
import { FILE_NAME_MAX, shortName } from "../../lib/fileName";
import { ColumnMappingPopover } from "./ColumnMappingPopover";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import styles from "./Recipients.module.scss";

type FileKind = keyof typeof T.fileTypes;



const kindOf = (name: string): FileKind => {
  const ext = name.split(".").pop()?.toLowerCase();
  return ext === "csv" || ext === "xlsx" || ext === "txt" ? ext : "other";
};

interface FileStripProps {
  editor: CampaignEditorState;
  file: CampaignDraftFile;
  primary: CampaignDraftFile | undefined;
  onPreview: () => void;
}

/**
 * One card per file: badge, name + counts + size, recipient column (inline) and an action group
 * (primary | columns mapping | preview | delete). The mapping opens in a small popover, so ten files stay ten rows.
 */
export function FileStrip({ editor: e, file, primary, onPreview }: FileStripProps) {
  const { dispatch, files } = e;
  const kind = kindOf(file.name);
  const count = e.draft.counts?.find((c) => c.fileName === file.name);
  const ready = file.status === "ready";
  const busy = files.busyId === file.name;
  const options = columnOptions(file.columns);
  const canMap = ready && !file.isPrimary && primary?.status === "ready";

  const meta =
    file.status === "failed"
      ? T.failedHint
      : file.status === "uploading"
        ? T.uploading
        : [T.fileCounts(count?.totalCount ?? null, count?.validCount ?? null), T.fileSize(file.size)].join(" · ");

  return (
    <div className={styles.strip} data-status={file.status}>
      <div className={styles.stripRow}>
        <span className={styles.badge} data-kind={kind} aria-hidden>
          {kind === "xlsx" ? <FileSpreadsheet size={22} strokeWidth={1.5} /> : <FileText size={22} strokeWidth={1.5} />}
          <span className={styles.badgeLabel}>{T.fileTypes[kind]}</span>
        </span>

        <span className={styles.stripText}>
          <Tooltip content={file.name} disabled={file.name.length <= FILE_NAME_MAX}>
            <span className={styles.stripName}>{shortName(file.name)}</span>
          </Tooltip>
          <span className={styles.stripMeta}>{meta}</span>
        </span>

        {/* Phone icon on every option + tooltip: reads as "the recipient (phone number) column". */}
        {ready && (
          <span className={styles.stripColumn}>
          <Tooltip content={T.recipientColumnLabel}>
            <Dropdown
              placeholder={T.recipientColumnPlaceholder}
              options={options.map((o) => ({ ...o, icon: <Phone size={12} className={styles.phoneIcon} /> }))}
              value={file.recipientColumn !== null ? String(file.recipientColumn) : null}
              onChange={(v) => v !== null && dispatch(A.recipientColumnChosen({ id: file.id, column: Number(v) }))}
              clearable={false}
              size="sm"
              name={`recipient-column-${file.id}`}
            />
          </Tooltip>
          </span>
        )}
        {/* Holds the column while the file uploads, so the actions stay in their column. */}
        {!ready && <span className={styles.stripColumn} aria-hidden />}

        {/* Primary file: a "Primary" tag; other files: the mapping button. Never an empty slot. */}
        <span className={styles.mapSlot}>
          {file.isPrimary ? (
            <Tooltip content={T.primaryHint}>
              <span className={styles.primaryTag}>
                <Crown size={12} />
                {T.primaryLabel}
              </span>
            </Tooltip>
          ) : (
            canMap && primary && <ColumnMappingPopover file={file} primary={primary} />
          )}
        </span>

        {/* Action cluster: primary | preview | delete, the same three on every file. */}
        <span className={styles.actionGroup} role="group">
          {file.isPrimary ? (
            <Tooltip content={T.isPrimary}>
              <span className={styles.primaryMark} aria-label={T.isPrimary}>
                <Crown size={13} />
              </span>
            </Tooltip>
          ) : (
            <IconAction label={T.setPrimary} icon={<Crown size={15} />} onClick={() => files.makePrimary(file.id)} disabledReason={!ready || busy ? T.uploading : undefined} />
          )}
          <span className={styles.actionDivider} aria-hidden />
          <IconAction label={T.preview} icon={<TableProperties size={15} />} onClick={onPreview} disabledReason={!ready ? T.uploading : undefined} />
          <span className={styles.actionDivider} aria-hidden />
          <IconAction
            label={T.remove}
            icon={<Trash2 size={15} />}
            onClick={() => files.remove(file.id)}
            disabledReason={file.status === "uploading" || busy ? T.uploading : undefined}
            danger
          />
        </span>
      </div>

      {file.status === "uploading" && (
        <span className={styles.progress} aria-hidden>
          <span />
        </span>
      )}

    </div>
  );
}

interface IconActionProps {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  /** Set = disabled, shown as the tooltip. */
  disabledReason?: string;
  danger?: boolean;
}

/** One icon in the action pill: the shared Button (ghost, icon-only) with its label as a tooltip. */
function IconAction({ label, icon, onClick, disabledReason, danger }: IconActionProps) {
  return (
    <Tooltip content={label} disabled={!!disabledReason}>
      <Button
        variant="ghost"
        size="xs"
        shape="pill"
        icon={icon}
        aria-label={label}
        onClick={onClick}
        disabled={!!disabledReason}
        disabledReason={disabledReason}
        className={styles.actionBtn}
        data-tone={danger ? "danger" : undefined}
      />
    </Tooltip>
  );
}
