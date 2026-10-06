import { useEffect, useMemo, type ReactNode } from "react";
import { LABEL_MAX_CHARS } from "../../lib/fileName";
import {
  BookUser,
  CircleCheck,
  CircleSlash,
  ClipboardPaste,
  Contact,
  Eraser,
  Hash,
  Upload,
  Users,
} from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  usePhonebookCount,
  usePhonebookGroups,
  type CampaignInputMethod,
} from "@/shared/api/campaign";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { campaignDraftActions as A } from "@/shared/slices";
import {
  Button,
  Checkbox,
  Chip,
  Dropdown,
  SegmentedControl,
  TextField,
  Tooltip,
  countryList,
} from "@/shared/ui/reusablecomponent";
import {
  PASTE_MAX_NUMBERS,
  PASTED_FILE_NAME,
  pastedNumbers,
} from "../../model/useCampaignFiles";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { EditorSection } from "./EditorSection";
import { ExcludeFiles } from "../recipients/ExcludeFiles";
import { UploadBody } from "../recipients/UploadBody";
import styles from "../CampaignEditor.module.scss";

const PASTE_FIELD_ID = "pasted-numbers";

const METHODS: CampaignInputMethod[] = ["upload", "copypaste", "phonebook"];
const METHOD_ICONS = {
  upload: <Upload size={14} />,
  copypaste: <ClipboardPaste size={14} />,
  phonebook: <BookUser size={14} />,
};

/** Upload | Copy Paste | Phonebook (warcs RecipientDetailsForm). */
export function RecipientsSection({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const { draft, files } = e;
  return (
    <EditorSection section="recipients" issues={e.issuesOf("recipients")} locked={e.sectionsLocked} open={e.isSectionOpen("recipients")} onOpenChange={(o) => e.setSectionOpen("recipients", o)}>
      {!files.canUpload ? (
        <p className={styles.notice}>
          {draft.channel ? T.nameFirst : T.selectChannelFirst}
        </p>
      ) : (
        <>
          <div className={styles.stack}>
            <span className={styles.fieldLabel}>{T.method}</span>
            <SegmentedControl
              ariaLabel={T.method}
              fullWidth
              value={draft.method}
              onChange={files.switchMethod}
              options={METHODS.map((m) => ({
                value: m,
                label: T.methods[m],
                icon: METHOD_ICONS[m],
                tooltip: T.methodHints[m],
              }))}
            />
          </div>
          {draft.method === "upload" && <UploadBody editor={e} />}
          {draft.method === "copypaste" && <CopyPasteBody editor={e} />}
          {draft.method === "phonebook" && <PhonebookBody editor={e} />}
          {/* Exclude files: Upload and Copy Paste only (warcs: a phonebook has none). */}
          {draft.method !== "phonebook" && <ExcludeFiles editor={e} />}
          <RecipientOptions editor={e} />
        </>
      )}
    </EditorSection>
  );
}

function CopyPasteBody({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, dispatch, files } = e;
  const numbers = pastedNumbers(draft.pastedText);
  const tooMany = numbers.length > PASTE_MAX_NUMBERS;
  const added = draft.files.some(
    (f) => f.name === PASTED_FILE_NAME && f.status === "ready",
  );
  const uploading =
    draft.files.some((f) => f.status === "uploading") || files.isProcessing;
  return (
    <>
      <div className={styles.stack}>
        {/* Heading row like "Included files": label + ⓘ on the left, the processed chips on the right. */}
        <div className={styles.fieldHead}>
          <label htmlFor={PASTE_FIELD_ID} className={styles.fieldLabel}>
            {T.pasteLabel}
            <Tooltip
              isInfotip
              ariaLabel={T.pasteLabel}
              content={T.pasteInfo(PASTE_MAX_NUMBERS)}
            />
          </label>
          <Counts editor={e} />
        </div>
        <TextField
          isTextbox
          rows={6}
          id={PASTE_FIELD_ID}
          value={draft.pastedText}
          // Phone numbers only: digits, +, -, commas and spaces (warcs).
          onChange={(text) =>
            dispatch(A.pastedTextChanged(text.replace(/[^0-9+\-,\s]/g, "")))
          }
          placeholder={T.pastePlaceholder}
          error={tooMany ? T.pasteTooMany(PASTE_MAX_NUMBERS) : undefined}
          name="pasted-numbers"
          // Count on the left, Clear + Add on the right, joined to the box.
          bottomBar={
            <>
              <span className={styles.pasteCount}>
                <Chip
                  size="sm"
                  tone={
                    tooMany ? "danger" : numbers.length ? "info" : "neutral"
                  }
                  icon={<Hash size={12} />}
                  label={T.pasteCount(numbers.length)}
                />
              </span>
              <span className={styles.pasteActions}>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Eraser size={14} />}
                  onClick={() => dispatch(A.pastedTextChanged(""))}
                  disabled={!draft.pastedText || uploading}
                  disabledReason={uploading ? T.processing : T.pasteEmpty}
                >
                  {T.pasteClear}
                </Button>
                <Button
                  size="sm"
                  icon={<ClipboardPaste size={14} />}
                  onClick={() => files.addPasted(numbers)}
                  disabled={!numbers.length || tooMany}
                  disabledReason={
                    tooMany ? T.pasteTooMany(PASTE_MAX_NUMBERS) : T.pasteEmpty
                  }
                  loading={uploading}
                >
                  {added ? T.pasteUpdate : T.pasteAdd}
                </Button>
              </span>
            </>
          }
        />
      </div>
    </>
  );
}

function PhonebookBody({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, dispatch } = e;
  const groups = usePhonebookGroups(CURRENT_TUC_ID, true);
  const total = usePhonebookCount(draft.phonebook.groupIds.map(Number));
  useEffect(() => {
    if (!total.isLoading && total.count !== draft.phonebook.count)
      dispatch(A.phonebookCounted(total.count));
  }, [total.isLoading, total.count, draft.phonebook.count, dispatch]);

  const options = (groups.data ?? []).map((g) => ({
    value: String(g.group_id),
    label: g.group_name,
  }));
  const choose = (groupIds: string[]) =>
    dispatch(
      A.phonebookGroupsChosen({
        groupIds,
        groupNames: groupIds.map(
          (id) => options.find((o) => o.value === id)?.label ?? id,
        ),
      }),
    );

  const groupCount = draft.phonebook.groupIds.length;
  return (
    <div className={styles.stack}>
      {/* Same heading row as Copy Paste / Upload: label on the left, the totals as chips on the right. */}
      <div className={styles.fieldHead}>
        <span className={styles.fieldLabel}>
          {T.groups}
          <span className={styles.required} aria-hidden>
            *
          </span>
        </span>
        {groupCount > 0 && (
          <span className={styles.chips}>
            <Chip
              size="sm"
              tone="neutral"
              icon={<Users size={12} />}
              label={T.groupsChip(groupCount)}
              title={T.groupsChipTitle}
            />
            <Chip
              size="sm"
              tone="success"
              icon={<Contact size={12} />}
              label={
                total.isLoading
                  ? T.groupsLoading
                  : T.groupsTotal(draft.phonebook.count)
              }
              title={T.contactsChipTitle}
            />
          </span>
        )}
      </div>
      <Dropdown
        labelMaxChars={LABEL_MAX_CHARS}
        multiple
        placeholder={T.groupsPlaceholder}
        options={options}
        value={draft.phonebook.groupIds}
        onChange={choose}
        searchable
        required
        name="phonebook-groups"
      />
    </div>
  );
}

/**
 * Recipient options as one quiet panel with a row each (warcs): default country code (every method;
 * a country dropdown when on) and remove duplicates (Upload / Copy Paste only).
 */
function RecipientOptions({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, dispatch } = e;
  const countries = useMemo(
    () =>
      countryList().map((c) => ({
        value: c.iso,
        label: T.countryOption(c.code, c.name),
      })),
    [],
  );
  const pickCountry = (iso: string | null) => {
    const country = countryList().find((c) => c.iso === iso);
    if (country)
      dispatch(
        A.optionsChanged({
          countryIso: country.iso,
          countryCode: `+${country.code}`,
        }),
      );
  };

  return (
    <div className={styles.options}>
      <OptionRow
        name="use-country-code"
        checked={draft.options.useDefaultCountryCode}
        onChange={(useDefaultCountryCode) =>
          dispatch(A.optionsChanged({ useDefaultCountryCode }))
        }
        title={T.useDefaultCountryCode}
        info={T.useDefaultCountryCodeInfo}
        hint={T.useDefaultCountryCodeHint}
      >
        {draft.options.useDefaultCountryCode && (
          <Dropdown
            labelMaxChars={LABEL_MAX_CHARS}
            className={styles.countrySelect}
            options={countries}
            value={draft.options.countryIso}
            onChange={pickCountry}
            searchable
            clearable={false}
            size="sm"
            placeholder={T.countryCode}
            name="country-code"
          />
        )}
      </OptionRow>

      {draft.method !== "phonebook" && (
        <OptionRow
          name="remove-duplicates"
          checked={draft.options.removeDuplicates}
          onChange={(removeDuplicates) =>
            dispatch(A.optionsChanged({ removeDuplicates }))
          }
          title={T.removeDuplicates}
          hint={T.removeDuplicatesHint}
        />
      )}
    </div>
  );
}

interface OptionRowProps {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  hint: string;
  /** ⓘ right after the title. */
  info?: string;
  /** Control on the right (e.g. the country dropdown). */
  children?: ReactNode;
}

/** Checkbox + title (+ ⓘ) with a one-line hint underneath, and an optional control on the right. */
function OptionRow({
  name,
  checked,
  onChange,
  title,
  hint,
  info,
  children,
}: OptionRowProps) {
  return (
    <div className={styles.optionRow}>
      <div className={styles.optionText}>
        <Checkbox
          checked={checked}
          onChange={onChange}
          name={name}
          label={
            <span className={styles.optionTitle}>
              {title}
              {info && (
                // Inside the label: keep the ⓘ from toggling the checkbox.
                <span onClick={(event) => event.preventDefault()}>
                  <Tooltip isInfotip ariaLabel={title} content={info} />
                </span>
              )}
            </span>
          }
        />
        <p className={styles.optionHint}>{hint}</p>
      </div>
      {children}
    </div>
  );
}

/** Processed numbers as chips (same as the upload totals): recipients, valid, excluded. */
function Counts({ editor: e }: { editor: CampaignEditorState }) {
  const counts = e.draft.counts;
  if (e.files.isProcessing)
    return <p className={styles.hint}>{T.processing}</p>;
  if (!counts) return null;
  const sum = (key: "totalCount" | "validCount" | "excludeCount") =>
    counts.reduce((n, c) => n + c[key], 0);
  return (
    <span className={styles.chips}>
      <Chip
        size="sm"
        tone="neutral"
        icon={<Users size={12} />}
        label={T.summary.recipientsChip(sum("totalCount"))}
        title={T.summary.recipients}
      />
      <Chip
        size="sm"
        tone="success"
        icon={<CircleCheck size={12} />}
        label={T.summary.validChip(sum("validCount"))}
        title={T.summary.valid}
      />
      {sum("excludeCount") > 0 && (
        <Chip
          size="sm"
          tone="warning"
          icon={<CircleSlash size={12} />}
          label={T.summary.invalidChip(sum("excludeCount"))}
          title={T.summary.invalid}
        />
      )}
    </span>
  );
}
