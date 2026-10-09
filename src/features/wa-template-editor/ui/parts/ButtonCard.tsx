import { X } from "lucide-react";
import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { useDomainOptions } from "@/shared/api/domain-options";
import {
  Button,
  Dropdown,
  FieldFooter,
  PhoneInput,
  TextField,
  type DropdownOption,
} from "@/shared/ui/reusablecomponent";
import {
  WA_LIMITS,
  buttonErrorKey,
  type WaButton,
  type WaButtonType,
  type WaFlowAction,
  type WaFlowIcon,
  type WaUrlType,
} from "@/entities/wa-template";
import { parseTracking, trackingUrls } from "../../lib/trackingUrl";
import styles from "../WaTemplateEditor.module.scss";

export interface ButtonCardProps {
  button: WaButton;
  index: number;
  /** Types this button may switch to (the "Type of Action" dropdown). */
  ctaTypes: WaButtonType[];
  /** Types at their maximum (switching to them is disabled). */
  disabledTypes: WaButtonType[];
  /** Label of a type in the dropdown / card title. */
  typeLabel?: (type: WaButtonType) => string;
  /** Carousel cards: every button (also Quick reply) can switch type. */
  switchAll?: boolean;
  /** Button text limit (carousel cards: 25). */
  textLimit?: number;
  errors: Record<string, string>;
  /** Limited-Time Offer: fixed type, can't be removed. */
  locked?: boolean;
  /** False hides the remove × (e.g. the last button of a carousel card). */
  removable?: boolean;
  /** Extra message for this button (e.g. Share Contact Info conflicts). */
  conflict?: string;
  onChange: (patch: Partial<WaButton>) => void;
  onRemove: () => void;
}

const DEFAULT_TEXT = T.defaultButtonText as Partial<
  Record<WaButton["type"], string>
>;
const URL_TYPES = (Object.keys(T.urlTypes) as WaUrlType[]).map((value) => ({
  value,
  label: T.urlTypes[value],
}));
const FLOW_ACTIONS = (Object.keys(T.flowActions) as WaFlowAction[]).map(
  (value) => ({ value, label: T.flowActions[value] }),
);
const FLOW_ICONS: DropdownOption[] = [
  { value: "default", label: T.flowIcons.default },
  ...(["DOCUMENT", "PROMOTION", "REVIEW"] as WaFlowIcon[]).map((value) => ({
    value,
    label: T.flowIcons[value],
  })),
];

/** One button's settings (warcs ButtonConfig). */
const defaultLabel = (type: WaButtonType) =>
  (T.buttonOptions as Partial<Record<WaButtonType, string>>)[type] ??
  DEFAULT_TEXT[type] ??
  type;

export function ButtonCard({
  button: b,
  index,
  ctaTypes,
  disabledTypes,
  typeLabel = defaultLabel,
  switchAll,
  textLimit = WA_LIMITS.buttonText,
  errors,
  locked,
  removable = true,
  conflict,
  onChange,
  onRemove,
}: ButtonCardProps) {
  const domains = useDomainOptions(CURRENT_TUC_ID);
  const domainList = domains.data ?? [];
  const err = (field: string) => errors[buttonErrorKey(b.id, field)];
  const field = (name: string) => buttonErrorKey(b.id, name);
  const isQuickReply = b.type === "QUICK_REPLY";

  const typeOptions: DropdownOption[] = ctaTypes.map((t) => ({
    value: t,
    label: typeLabel(t),
    disabled: t !== b.type && disabledTypes.includes(t),
  }));
  const switchType = (type: WaButtonType) =>
    onChange({ type, text: DEFAULT_TEXT[type] ?? "" });

  const setUrlType = (urlType: WaUrlType) => {
    if (urlType === "tracking") {
      const { domain, slug } = parseTracking(b.url, b.sampleUrl, domainList);
      const first = domain ?? domainList[0];
      onChange({
        urlType,
        ...(first ? trackingUrls(first, slug) : { url: "", sampleUrl: "" }),
      });
    } else {
      onChange({
        urlType,
        url: b.urlType === "tracking" ? "" : b.url,
        sampleUrl: "",
      });
    }
  };
  const tracking =
    b.urlType === "tracking"
      ? parseTracking(b.url, b.sampleUrl, domainList)
      : null;

  const text = (placeholder: string, readOnly = false) => (
    <div data-field={field("text")}>
      <TextField
        label={T.buttonText}
        value={b.text}
        onChange={(value) => onChange({ text: value })}
        placeholder={placeholder}
        maxLength={textLimit}
        required
        readOnly={readOnly}
        name={field("text")}
        error={err("text")}
      />
      {!readOnly && <FieldFooter count={b.text.length} max={textLimit} />}
    </div>
  );

  return (
    <fieldset className={styles.buttonCard}>
      <legend className={styles.buttonCardHead}>
        <span>{`${index + 1}. ${typeLabel(b.type)}`}</span>
        {!locked && removable && (
          <Button
            variant="ghost"
            size="xs"
            icon={<X size={14} />}
            aria-label={T.removeButton}
            onClick={onRemove}
          />
        )}
      </legend>

      <div className={styles.grid2}>
        {(switchAll || (!isQuickReply && b.type !== "SHARE_CONTACT_INFO")) && (
          <Dropdown
            label={T.typeOfAction}
            options={typeOptions}
            value={b.type}
            onChange={(value) => value && switchType(value as WaButtonType)}
            clearable={false}
            disabled={locked}
            disabledReason={T.ltoLocked}
            name={field("type")}
          />
        )}

        {isQuickReply && text(DEFAULT_TEXT.QUICK_REPLY ?? "")}
        {b.type === "SHARE_CONTACT_INFO" &&
          text(DEFAULT_TEXT.SHARE_CONTACT_INFO ?? "", true)}
        {b.type === "SPM" && text(DEFAULT_TEXT.SPM ?? "", true)}

        {b.type === "URL" && (
          <>
            {text(DEFAULT_TEXT.URL ?? "")}
            <Dropdown
              label={T.urlType}
              options={URL_TYPES}
              value={b.urlType}
              onChange={(value) => value && setUrlType(value as WaUrlType)}
              clearable={false}
              name={field("urlType")}
            />
            {b.urlType !== "tracking" && (
              <div data-field={field("url")}>
                <TextField
                  label={T.websiteUrl}
                  value={b.url}
                  onChange={(url) => onChange({ url })}
                  placeholder={T.websiteUrlPlaceholder}
                  maxLength={WA_LIMITS.url}
                  required
                  name={field("url")}
                  error={err("url")}
                />
              </div>
            )}
            {b.urlType === "dynamic" && (
              <div data-field={field("sampleUrl")}>
                <TextField
                  label={T.sampleUrl}
                  value={b.sampleUrl}
                  onChange={(sampleUrl) => onChange({ sampleUrl })}
                  placeholder={T.sampleUrlPlaceholder}
                  helperText={T.sampleUrlHint}
                  required
                  name={field("sampleUrl")}
                  error={err("sampleUrl")}
                />
              </div>
            )}
            {b.urlType === "tracking" && (
              <>
                <div data-field={field("domain")}>
                  <Dropdown
                    label={T.domain}
                    options={domainList.map((d) => ({ value: d, label: d }))}
                    value={tracking?.domain ?? null}
                    onChange={(domain) =>
                      domain &&
                      onChange(trackingUrls(domain, tracking?.slug ?? ""))
                    }
                    placeholder={
                      domains.isPending
                        ? T.domainLoading
                        : domainList.length
                          ? T.domainPlaceholder
                          : T.noDomain
                    }
                    clearable={false}
                    required
                    name={field("domain")}
                    error={err("domain")}
                  />
                </div>
                <TextField
                  label={T.trackingVariable}
                  value="{{1}}"
                  onChange={() => undefined}
                  disabled
                  name={field("variable")}
                />
                {b.sampleUrl && (
                  <p className={`${styles.fieldHint} ${styles.full}`}>
                    {T.trackingSample(b.sampleUrl)}
                  </p>
                )}
              </>
            )}
          </>
        )}

        {b.type === "PHONE_NUMBER" && (
          <>
            {text(DEFAULT_TEXT.PHONE_NUMBER ?? "")}
            <div data-field={field("phoneNumber")} className={styles.full}>
              <PhoneInput
                label={T.phoneNumber}
                value={b.phoneNumber}
                onChange={(phoneNumber) => onChange({ phoneNumber })}
                required
                error={err("phoneNumber")}
              />
            </div>
          </>
        )}

        {b.type === "FLOW" && (
          <>
            <Dropdown
              label={T.flowIcon}
              options={FLOW_ICONS}
              value={b.flowIcon ?? "default"}
              onChange={(value) =>
                onChange({
                  flowIcon:
                    !value || value === "default"
                      ? null
                      : (value as WaFlowIcon),
                })
              }
              clearable={false}
              name={field("icon")}
            />
            {text(DEFAULT_TEXT.FLOW ?? "")}
            <div data-field={field("flowId")}>
              <TextField
                label={T.flowId}
                value={b.flowId}
                onChange={(flowId) => onChange({ flowId })}
                placeholder={T.flowIdPlaceholder}
                required
                name={field("flowId")}
                error={err("flowId")}
              />
            </div>
            <Dropdown
              label={T.flowAction}
              options={FLOW_ACTIONS}
              value={b.flowAction}
              onChange={(value) =>
                value && onChange({ flowAction: value as WaFlowAction })
              }
              clearable={false}
              name={field("flowAction")}
            />
            {b.flowAction === "navigate" && (
              <div data-field={field("navigateScreen")}>
                <TextField
                  label={T.navigateScreen}
                  value={b.navigateScreen}
                  onChange={(navigateScreen) => onChange({ navigateScreen })}
                  placeholder={T.navigateScreenPlaceholder}
                  required
                  name={field("navigateScreen")}
                  error={err("navigateScreen")}
                />
              </div>
            )}
          </>
        )}

        {b.type === "COPY_CODE" && (
          <div data-field={field("copyCode")}>
            <TextField
              label={T.copyCode}
              value={b.copyCode}
              onChange={(copyCode) => onChange({ copyCode })}
              placeholder={
                locked ? T.copyCodeLtoPlaceholder : T.copyCodePlaceholder
              }
              maxLength={WA_LIMITS.copyCode}
              required
              name={field("copyCode")}
              error={err("copyCode")}
            />
            <FieldFooter count={b.copyCode.length} max={WA_LIMITS.copyCode} />
          </div>
        )}
      </div>
      {conflict && <p className={styles.fieldError}>{conflict}</p>}
    </fieldset>
  );
}
