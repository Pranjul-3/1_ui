import { Braces, X } from "lucide-react";
import {
  RCS_EDITOR_TEXT as T,
  RCS_SUGGESTION_TYPE_LABELS,
  RCS_URL_APPLICATION_LABELS,
} from "@/shared/config/constants";
import type {
  RcsSuggestion,
  RcsSuggestionType,
  RcsUrlApplication,
} from "@/shared/api/rcs-template";
import {
  Button,
  DateTimePicker,
  Dropdown,
  FieldFooter,
  PhoneInput,
  TextField,
  type DropdownOption,
} from "@/shared/ui/reusablecomponent";
import {
  RCS_LIMITS,
  RCS_VARIABLE_TOKEN,
  effectiveLength,
  insertVariable,
} from "@/entities/rcs-template";
import { buildFullUrl } from "../../lib/templateData";
import styles from "../RcsTemplateEditor.module.scss";

const L = RCS_LIMITS.suggestion;

const toOptions = <K extends string>(
  labels: Record<K, string>,
): DropdownOption[] =>
  (Object.keys(labels) as K[]).map((value) => ({
    value,
    label: labels[value],
  }));

const TYPE_OPTIONS = toOptions(RCS_SUGGESTION_TYPE_LABELS);
const APPLICATION_OPTIONS = toOptions(RCS_URL_APPLICATION_LABELS);

/** Fields that belong to each type; switching type clears the rest (warcs handleSuggestionTypeChange). */
const TYPE_FIELDS: Record<RcsSuggestionType, Array<keyof RcsSuggestion>> = {
  reply: [],
  url_action: ["url", "application"],
  url_button_with_tracking: [
    "domain",
    "variableName",
    "fullUrl",
    "application",
  ],
  dialer_action: ["dialType", "phoneNumber"],
  view_location_latlong: ["latitude", "longitude", "label"],
  view_location_query: ["query"],
  share_location: [],
  calendar_event: ["startTime", "endTime", "title", "description", "timeZone"],
};

/** Default editable variable name for Dynamic Link Tracking. */
const DEFAULT_TRACKING_VARIABLE = RCS_VARIABLE_TOKEN.slice(1, -1);

type TextKey =
  | "displayText"
  | "postback"
  | "url"
  | "phoneNumber"
  | "latitude"
  | "longitude"
  | "label"
  | "query"
  | "title"
  | "description"
  | "timeZone";

export interface SuggestionFieldsProps {
  index: number;
  suggestion: RcsSuggestion;
  errors: (field: keyof RcsSuggestion) => string | undefined;
  /** data-field prefix for scrolling to errors. */
  fieldPrefix: string;
  domainOptions: DropdownOption[];
  onChange: (next: RcsSuggestion) => void;
  onRemove: () => void;
}

export function SuggestionFields({
  index,
  suggestion: s,
  errors,
  fieldPrefix,
  domainOptions,
  onChange,
  onRemove,
}: SuggestionFieldsProps) {
  const set = (patch: Partial<RcsSuggestion>) => onChange({ ...s, ...patch });

  const changeType = (type: RcsSuggestionType) => {
    const next: RcsSuggestion = {
      suggestionType: type,
      displayText: s.displayText,
      postback: s.postback,
      suggestionId: s.suggestionId,
    };
    if (type === "url_action" || type === "url_button_with_tracking")
      next.application = "BROWSER";
    // Only phone numbers are offered (no dial-type choice).
    if (type === "dialer_action") next.dialType = "PHONE_NUMBER";
    if (type === "url_button_with_tracking") {
      next.domain = domainOptions[0]?.value;
      next.variableName = s.variableName || DEFAULT_TRACKING_VARIABLE;
      next.fullUrl = buildFullUrl(next.domain, next.variableName);
    }
    TYPE_FIELDS[type].forEach((field) => {
      if (next[field] === undefined && s[field] !== undefined)
        Object.assign(next, { [field]: s[field] });
    });
    onChange(next);
  };

  const field = (key: keyof RcsSuggestion) => `${fieldPrefix}.${index}.${key}`;

  // A missing domain is filled with the first one when the draft is read (withDefaultDomain), not here.

  /** Inserts [custom_param] at the cursor of that field (warcs handleAddVariable). */
  const addVariable = (key: TextKey, max?: number) => {
    const el = document.querySelector<HTMLInputElement>(
      `[data-field="${CSS.escape(field(key))}"] input`,
    );
    const current = s[key] ?? "";
    const selection =
      el && el.selectionStart !== null && el.selectionEnd !== null
        ? { start: el.selectionStart, end: el.selectionEnd }
        : null;
    const next = insertVariable(
      current,
      RCS_VARIABLE_TOKEN,
      selection,
      max ?? Number.MAX_SAFE_INTEGER,
    );
    if (next !== null) set({ [key]: next });
  };

  const text = (
    key: TextKey,
    label: string,
    options: {
      max?: number;
      placeholder?: string;
      variable?: boolean;
      optional?: boolean;
    } = {},
  ) => {
    const value = s[key] ?? "";
    return (
      <div data-field={field(key)} className={styles.suggestionField}>
        <TextField
          label={label}
          value={value}
          onChange={(next) => set({ [key]: next })}
          maxLength={options.max}
          countLength={options.variable ? effectiveLength : undefined}
          placeholder={options.placeholder}
          required={!options.optional}
          error={errors(key)}
        />
        {(options.max !== undefined || options.variable) && (
          <FieldFooter
            count={options.variable ? effectiveLength(value) : value.length}
            max={options.max}
          >
            {options.variable && (
              <Button
                variant="outline"
                size="xs"
                icon={<Braces size={12} />}
                onClick={() => addVariable(key, options.max)}
              >
                {T.addVariable}
              </Button>
            )}
          </FieldFooter>
        )}
      </div>
    );
  };

  const endMin = (() => {
    const start = s.startTime ? new Date(s.startTime.replace(" ", "T")) : null;
    return start && !Number.isNaN(start.getTime()) && start > new Date()
      ? start
      : ("now" as const);
  })();

  return (
    <fieldset className={styles.suggestion}>
      <legend className={styles.suggestionHeader}>
        {T.suggestion(index + 1)}
        <Button
          variant="ghost"
          size="sm"
          icon={<X size={14} />}
          aria-label={T.remove}
          onClick={onRemove}
        />
      </legend>

      <div className={styles.grid2}>
        <Dropdown
          label={T.suggestionType}
          options={TYPE_OPTIONS}
          value={s.suggestionType}
          onChange={(v) => v && changeType(v as RcsSuggestionType)}
          clearable={false}
        />
        {text("displayText", T.displayText, {
          max: L.displayText,
          variable: true,
        })}
        {text("postback", T.postback, { max: L.postback, variable: true })}

        {s.suggestionType === "url_action" && (
          <>
            {text("url", T.url, { max: L.url, variable: true })}
            <Dropdown
              label={T.openIn}
              options={APPLICATION_OPTIONS}
              value={s.application ?? "BROWSER"}
              onChange={(v) =>
                v && set({ application: v as RcsUrlApplication })
              }
              clearable={false}
            />
          </>
        )}

        {s.suggestionType === "url_button_with_tracking" && (
          <>
            <div data-field={field("domain")}>
              <Dropdown
                label={T.domain}
                options={domainOptions}
                value={s.domain ?? null}
                onChange={(domain) =>
                  set({
                    domain: domain ?? undefined,
                    fullUrl: buildFullUrl(domain ?? undefined, s.variableName),
                  })
                }
                clearable={false}
                required
                error={errors("domain")}
              />
            </div>
            <div data-field={field("variableName")}>
              <TextField
                label={T.variableName}
                value={s.variableName ?? ""}
                onChange={(variableName) =>
                  set({
                    variableName,
                    fullUrl: buildFullUrl(s.domain, variableName),
                  })
                }
                required
                error={errors("variableName")}
              />
            </div>
            <div className={styles.suggestionWide}>
              <TextField
                label={T.sampleUrl}
                value={s.fullUrl ?? ""}
                onChange={() => undefined}
                disabled
                placeholder={T.sampleUrlHint}
                error={errors("fullUrl")}
              />
            </div>
          </>
        )}

        {s.suggestionType === "dialer_action" && (
          <div data-field={field("phoneNumber")}>
            <PhoneInput
              label={T.phoneToDial}
              value={s.phoneNumber ?? ""}
              onChange={(phoneNumber) => set({ phoneNumber })}
              required
              error={errors("phoneNumber")}
            />
          </div>
        )}

        {s.suggestionType === "view_location_latlong" && (
          <>
            {text("latitude", T.latitude)}
            {text("longitude", T.longitude)}
            {text("label", T.label, { max: L.label })}
          </>
        )}

        {s.suggestionType === "view_location_query" &&
          text("query", T.query, {
            max: L.query,
            placeholder: T.queryPlaceholder,
            variable: true,
          })}

        {s.suggestionType === "calendar_event" && (
          <>
            <div data-field={field("startTime")}>
              <DateTimePicker
                label={T.startTime}
                value={s.startTime ?? ""}
                onChange={(startTime) => set({ startTime })}
                min="now"
                required
                error={errors("startTime")}
              />
            </div>
            <div data-field={field("endTime")}>
              <DateTimePicker
                label={T.endTime}
                value={s.endTime ?? ""}
                onChange={(endTime) => set({ endTime })}
                min={endMin}
                required
                error={errors("endTime")}
              />
            </div>
            {text("title", T.eventTitle, { max: L.title })}
            {text("description", T.eventDescription, { max: L.description })}
            {text("timeZone", T.timeZone, {
              placeholder: T.timeZonePlaceholder,
              optional: true,
            })}
          </>
        )}
      </div>
    </fieldset>
  );
}
