import { CircleCheck, FileImage, Link2, Type, Upload } from "lucide-react";
import { LABEL_MAX_CHARS } from "../../lib/fileName";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  campaignDraftActions as A,
  useToast,
  type CampaignDraftVariable,
  type CampaignVariableMode,
} from "@/shared/slices";
import {
  Dropdown,
  SegmentedControl,
  TextField,
  Tooltip,
  useFilePicker,
} from "@/shared/ui/reusablecomponent";
import {
  MEDIA_ACCEPT,
  hasBadUrl,
  type VariableItem,
} from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import type { VariableMappingState } from "../../model/useVariableMapping";
import styles from "./Variables.module.scss";

const KIND_ICON = {
  text: <Type size={12} />,
  media: <FileImage size={12} />,
  url: <Link2 size={12} />,
};
const MODES: CampaignVariableMode[] = ["column", "static"];
const STATIC_ONLY: CampaignVariableMode[] = ["static"];
/** Tokens up to this length fit the token column; longer ones get a tooltip. */
const TOKEN_FULL_CHARS = 14;

interface VariableRowProps {
  editor: CampaignEditorState;
  m: VariableMappingState;
  item: VariableItem;
}

/** One variable on one line: token + kind | Column / Text (URL) | value | ✓. */
export function VariableRow({ editor: e, m, item }: VariableRowProps) {
  const v: CampaignDraftVariable | undefined = e.draft.variables[item.index];
  if (!v) return null;
  const set = (patch: Partial<CampaignDraftVariable>) =>
    e.dispatch(A.variableChanged({ index: item.index, patch }));
  const needsUrl = item.kind !== "text";
  const done = m.filled(item);
  const badUrl = hasBadUrl(item, v);
  const uploading = m.uploadingIndex === item.index;

  return (
    <div
      className={styles.row}
      data-done={done || undefined}
      data-kind={item.kind}
    >
      <span className={styles.token}>
        <Tooltip content={T.vars.kinds[item.kind](item.media)}>
          <span className={styles.kindIcon}>{KIND_ICON[item.kind]}</span>
        </Tooltip>
        {/* Long names are cut by the column width; the tooltip shows the whole token. */}
        <Tooltip
          content={T.variable(item.name)}
          disabled={T.variable(item.name).length <= TOKEN_FULL_CHARS}
        >
          <code>{T.variable(item.name)}</code>
        </Tooltip>
      </span>

      {/* Same switch on every row; Phonebook has no columns, so it offers the fixed value only. */}
      <SegmentedControl
        size="sm"
        fullWidth
        className={styles.mode}
        ariaLabel={T.variable(item.name)}
        value={m.isPhonebook ? "static" : v.mode}
        onChange={(mode) => set({ mode })}
        options={(m.isPhonebook ? STATIC_ONLY : MODES).map((mode) => ({
          value: mode,
          label:
            mode === "column"
              ? T.fromColumn
              : needsUrl
                ? T.vars.url
                : T.fixedText,
        }))}
      />

      <span className={styles.value}>
        {v.mode === "column" && !m.isPhonebook ? (
          <Dropdown
            labelMaxChars={LABEL_MAX_CHARS}
            placeholder={T.columnPlaceholder}
            options={m.options}
            value={v.column !== null ? String(v.column) : null}
            onChange={(c) => set({ column: c === null ? null : Number(c) })}
            disabled={!m.canUseColumns}
            disabledReason={T.primaryFirst}
            name={`variable-column-${item.index}`}
          />
        ) : (
          <StaticValue
            editor={e}
            m={m}
            item={item}
            value={v}
            badUrl={badUrl}
            needsUrl={needsUrl}
            uploading={uploading}
          />
        )}
      </span>

      <span
        className={styles.status}
        aria-label={done ? T.vars.mapped : T.vars.notMapped}
      >
        {done ? <CircleCheck size={16} /> : <span className={styles.dot} />}
      </span>
    </div>
  );
}

interface StaticValueProps extends VariableRowProps {
  value: CampaignDraftVariable;
  badUrl: boolean;
  needsUrl: boolean;
  uploading: boolean;
}

/** Fixed text / URL. WhatsApp media variables get an Upload icon inside the field; RCS has none. */
function StaticValue({
  editor: e,
  m,
  item,
  value: v,
  badUrl,
  needsUrl,
  uploading,
}: StaticValueProps) {
  const toast = useToast();
  const set = (patch: Partial<CampaignDraftVariable>) =>
    e.dispatch(A.variableChanged({ index: item.index, patch }));
  const media =
    item.kind === "media" && item.media && m.canUpload ? item.media : null;
  const picker = useFilePicker({
    accept: media ? MEDIA_ACCEPT[media] : [],
    onPick: ([file]) => file && m.uploadMedia(item, file),
    onReject: () => media && toast.error(T.vars.wrongType(media)),
  });

  return (
    <>
      <TextField
        value={v.value}
        // Typing always means a fixed value (phonebook rows have no switch).
        onChange={(value) =>
          set({ mode: "static", value, fileName: undefined })
        }
        placeholder={needsUrl ? T.vars.urlPlaceholder : T.valuePlaceholder}
        error={badUrl ? T.vars.badUrl : undefined}
        name={`variable-value-${item.index}`}
        action={
          media
            ? {
                icon: <Upload size={14} />,
                ariaLabel: uploading
                  ? T.vars.uploading
                  : T.vars.uploadHint(media),
                // Outlined so it reads as a button inside the field.
                variant: "outline",
                showResult: false,
                onClick: picker.open,
                disabled: !!m.uploadBlockedReason || uploading,
                disabledReason: m.uploadBlockedReason ?? T.vars.uploading,
              }
            : undefined
        }
      />
      {media && picker.input}
    </>
  );
}
