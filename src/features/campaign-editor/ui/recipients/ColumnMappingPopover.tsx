import { useCallback, useRef, useState } from "react";
import { LABEL_MAX_CHARS } from "../../lib/fileName";
import { ArrowRight, Columns3, Lock, Phone, X } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  campaignDraftActions as A,
  useCampaignDraftDispatch,
  type CampaignDraftFile,
} from "@/shared/slices";
import {
  Button,
  Dropdown,
  Popover,
  Tooltip,
} from "@/shared/ui/reusablecomponent";
import { columnLabel, columnOptions } from "../../lib/columns";
import { shortName } from "../../lib/fileName";
import styles from "./Recipients.module.scss";

const PANEL_MAX_HEIGHT = 380;
const PANEL_WIDTH = 340;

interface ColumnMappingPopoverProps {
  file: CampaignDraftFile;
  primary: CampaignDraftFile;
}

/**
 * Header mapping of a non-primary file, out of the way: a small "columns 1/3" button in the file's action
 * group opens a floating panel (not a modal) with one row per primary column. Every change goes to Redux.
 */
export function ColumnMappingPopover({
  file,
  primary,
}: ColumnMappingPopoverProps) {
  const dispatch = useCampaignDraftDispatch();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const options = columnOptions(file.columns);
  const mapped = primary.columns.filter(
    (_, i) => file.mapping[i] != null,
  ).length;

  return (
    <>
      <Tooltip content={T.mapTitle(shortName(primary.name))} disabled={open}>
        <Button
          ref={anchorRef}
          variant="outline"
          size="xs"
          shape="pill"
          icon={<Columns3 size={14} />}
          className={styles.mapButton}
          data-complete={mapped === primary.columns.length || undefined}
          aria-label={T.mapColumns}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {T.mapCount(mapped, primary.columns.length)}
        </Button>
      </Tooltip>

      <Popover
        open={open}
        onClose={close}
        anchorRef={anchorRef}
        ariaLabel={T.mapColumns}
        width={PANEL_WIDTH}
        maxHeight={PANEL_MAX_HEIGHT}
      >
        <div className={styles.mapPanelHead}>
          <span>
            <strong>{T.mapColumns}</strong>
            <small>{T.mapTitle(shortName(primary.name))}</small>
          </span>
          <Button
            variant="ghost"
            size="xs"
            icon={<X size={14} />}
            aria-label={T.previewModal.close}
            onClick={close}
          />
        </div>
        <div className={styles.mapRows}>
          {primary.columns.map((_, i) => {
            const isRecipient = i === primary.recipientColumn;
            return (
              <div
                key={i}
                className={styles.mapRow}
                data-locked={isRecipient || undefined}
              >
                <Dropdown
                  labelMaxChars={LABEL_MAX_CHARS}
                  placeholder={T.notMapped}
                  options={options}
                  value={
                    file.mapping[i] != null ? String(file.mapping[i]) : null
                  }
                  onChange={(v) =>
                    dispatch(
                      A.columnMapped({
                        id: file.id,
                        primaryColumn: i,
                        column: v === null ? null : Number(v),
                      }),
                    )
                  }
                  size="sm"
                  name={`map-${file.id}-${i}`}
                  // Recipient ↔ recipient is automatic and can't be changed.
                  disabled={isRecipient}
                  disabledReason={T.recipientAutoMapped}
                  clearable={!isRecipient}
                />
                {isRecipient ? (
                  <Lock size={12} className={styles.mapArrow} aria-hidden />
                ) : (
                  <ArrowRight
                    size={13}
                    className={styles.mapArrow}
                    aria-hidden
                  />
                )}
                <span
                  className={styles.mapTarget}
                  title={columnLabel(primary.columns, i)}
                >
                  {isRecipient && (
                    <Phone size={11} className={styles.phoneIcon} aria-hidden />
                  )}
                  {columnLabel(primary.columns, i)}
                </span>
              </div>
            );
          })}
        </div>
      </Popover>
    </>
  );
}
