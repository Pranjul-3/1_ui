import { useMemo } from "react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { useDomainOptions } from "@/shared/api/domain-options";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { campaignDraftActions as A, type ExpiryUnit } from "@/shared/slices";
import {
  Checkbox,
  DateTimePicker,
  Dropdown,
  SegmentedControl,
  TextField,
} from "@/shared/ui/reusablecomponent";
import {
  EXPIRY_UNITS,
  hasExpiry,
  shortenerVariables,
} from "@/entities/campaign";
import { LABEL_MAX_CHARS } from "../../lib/fileName";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { OptionRow } from "../parts/OptionRow";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

/** Additional settings (warcs): URL shortener (both channels) and message expiry (RCS only). */
export function SettingsSection({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const { draft, dispatch } = e;
  const { shortener, expiry } = draft.settings;
  const domains = useDomainOptions(
    shortener.enabled ? CURRENT_TUC_ID : undefined,
  );

  // Everything below is worked out from the draft (no extra state).
  const eligible = useMemo(() => shortenerVariables(draft), [draft]);
  const shortenerBlocked = !draft.template.id
    ? T.settings.noTemplate
    : !eligible.length
      ? T.settings.noVariables
      : undefined;
  const variableOptions = eligible.map((item) => ({
    value: item.slot.placeHolder || item.name,
    label: T.variable(item.name),
  }));

  return (
    <EditorSection
      section="settings"
      issues={e.issuesOf("settings")}
      locked={e.sectionsLocked}
      open={e.isSectionOpen("settings")}
      onOpenChange={(o) => e.setSectionOpen("settings", o)}
    >
      <div className={styles.options}>
        <OptionRow
          name="url-shortener"
          checked={shortener.enabled}
          onChange={(enabled) => dispatch(A.shortenerChanged({ enabled }))}
          title={T.settings.shortener}
          hint={T.settings.shortenerHint}
          info={T.settings.shortenerInfo}
          disabledReason={shortener.enabled ? undefined : shortenerBlocked}
          details={
            <>
              <div className={styles.grid2}>
                <Dropdown
                  labelMaxChars={LABEL_MAX_CHARS}
                  label={T.settings.domain}
                  placeholder={T.settings.domainPlaceholder}
                  options={(domains.data ?? []).map((d) => ({
                    value: d,
                    label: d,
                  }))}
                  value={shortener.domain || null}
                  onChange={(domain) =>
                    dispatch(A.shortenerChanged({ domain: domain ?? "" }))
                  }
                  required
                  name="shortener-domain"
                />
                <div className={styles.stack}>
                  <span className={styles.fieldLabel}>{T.settings.scope}</span>
                  <SegmentedControl
                    ariaLabel={T.settings.scope}
                    fullWidth
                    value={shortener.scope}
                    onChange={(scope) =>
                      dispatch(A.shortenerChanged({ scope, placeholders: [] }))
                    }
                    options={[
                      {
                        value: "all",
                        label: T.settings.scopeAll(eligible.length),
                      },
                      { value: "selected", label: T.settings.scopeSelected },
                    ]}
                  />
                </div>
              </div>
              {shortener.scope === "selected" && (
                <Dropdown
                  multiple
                  labelMaxChars={LABEL_MAX_CHARS}
                  label={T.settings.variables}
                  placeholder={T.settings.variablesPlaceholder}
                  options={variableOptions}
                  value={shortener.placeholders}
                  onChange={(placeholders) =>
                    dispatch(A.shortenerChanged({ placeholders }))
                  }
                  required
                  name="shortener-variables"
                />
              )}
              <Checkbox
                checked={shortener.trackLocation}
                onChange={(trackLocation) =>
                  dispatch(A.shortenerChanged({ trackLocation }))
                }
                label={T.settings.trackLocation}
                description={T.settings.trackLocationHint}
                name="shortener-track-location"
              />
            </>
          }
        />

        {/* Message expiry is RCS only; the channel in Redux decides. */}
        {hasExpiry(draft.channel) && (
          <OptionRow
            name="message-expiry"
            checked={expiry.enabled}
            onChange={(enabled) => dispatch(A.expiryChanged({ enabled }))}
            title={T.settings.expiry}
            hint={T.settings.expiryHint}
            info={T.settings.expiryMax}
            details={
              <>
                <SegmentedControl
                  ariaLabel={T.settings.expiryMode}
                  fullWidth
                  value={expiry.mode}
                  onChange={(mode) => dispatch(A.expiryChanged({ mode }))}
                  options={[
                    { value: "duration", label: T.settings.expiryDuration },
                    { value: "until", label: T.settings.expiryUntil },
                  ]}
                />
                {expiry.mode === "duration" ? (
                  <div className={styles.grid2}>
                    <TextField
                      type="number"
                      label={T.settings.amount}
                      value={expiry.amount}
                      onChange={(amount) =>
                        dispatch(A.expiryChanged({ amount }))
                      }
                      placeholder={T.settings.amountPlaceholder}
                      required
                      name="expiry-amount"
                    />
                    <Dropdown
                      label={T.settings.unit}
                      options={EXPIRY_UNITS.map((u) => ({
                        value: u,
                        label: T.settings.units[u],
                      }))}
                      value={expiry.unit}
                      onChange={(unit) =>
                        unit &&
                        dispatch(A.expiryChanged({ unit: unit as ExpiryUnit }))
                      }
                      clearable={false}
                      name="expiry-unit"
                    />
                  </div>
                ) : (
                  <div className={styles.grid2}>
                    <DateTimePicker
                      label={T.settings.until}
                      value={expiry.until}
                      onChange={(until) => dispatch(A.expiryChanged({ until }))}
                      min="now"
                      required
                    />
                  </div>
                )}
              </>
            }
          />
        )}
      </div>
    </EditorSection>
  );
}
