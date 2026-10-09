import { Plus, X } from "lucide-react";
import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  Button,
  Checkbox,
  SegmentedControl,
  TextField,
} from "@/shared/ui/reusablecomponent";
import { WA_LIMITS, type WaOtpDelivery } from "@/entities/wa-template";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

const DELIVERIES: WaOtpDelivery[] = ["zero-tap", "one-tap", "copy-code"];

/** Zero-tap / one-tap / copy code + the apps that receive the code (warcs CodeDeliverySetup). */
export function CodeDeliverySection({
  editor: e,
}: {
  editor: WaTemplateEditorState;
}) {
  const { draft, dispatch, errors } = e;
  const { otp } = draft;
  const setOtp = (patch: Partial<typeof otp>) =>
    dispatch({ type: "setOtp", patch });
  const setApp = (index: number, patch: Partial<(typeof otp.apps)[number]>) =>
    setOtp({
      apps: otp.apps.map((a, i) => (i === index ? { ...a, ...patch } : a)),
    });

  return (
    <section className={styles.section} data-field="otp.apps">
      <div>
        <h3 className={styles.sectionTitle}>{T.sections.codeDelivery}</h3>
        <p className={styles.sectionSubtitle}>
          {T.sections.codeDeliverySubtitle}
        </p>
      </div>
      {/* Hover an option for its description; hover its ⓘ for when it works. */}
      <SegmentedControl
        ariaLabel={T.sections.codeDelivery}
        value={otp.delivery}
        onChange={(delivery) => setOtp({ delivery })}
        options={DELIVERIES.map((d) => ({
          value: d,
          label: T.codeDelivery[d].title,
          tooltip: T.codeDelivery[d].text,
          info: d === "copy-code" ? T.tips.copyCode : T.tips.autofill,
        }))}
        fullWidth
      />

      {otp.delivery === "zero-tap" && (
        <div data-field="otp.terms" className={styles.infoNote}>
          <Checkbox
            checked={otp.zeroTapAccepted}
            onChange={(zeroTapAccepted) => setOtp({ zeroTapAccepted })}
            label={T.zeroTapTerms}
            error={errors["otp.terms"]}
            name="zero-tap-terms"
          />
        </div>
      )}

      {otp.delivery !== "copy-code" && (
        <div className={styles.stack}>
          <h4 className={styles.sectionTitle}>{T.apps}</h4>
          {errors["otp.apps"] && (
            <p className={styles.fieldError}>{errors["otp.apps"]}</p>
          )}
          {otp.apps.map((app, i) => (
            <div key={i} className={styles.appRow}>
              <div data-field={`otp.app.${i}.packageName`}>
                <TextField
                  label={T.packageName}
                  value={app.packageName}
                  onChange={(packageName) => setApp(i, { packageName })}
                  placeholder={T.packageNamePlaceholder}
                  maxLength={WA_LIMITS.packageName}
                  required
                  name={`app-${i}-package`}
                  error={errors[`otp.app.${i}.packageName`]}
                />
              </div>
              <div data-field={`otp.app.${i}.signatureHash`}>
                <TextField
                  label={T.signatureHash}
                  value={app.signatureHash}
                  onChange={(signatureHash) => setApp(i, { signatureHash })}
                  placeholder={T.signatureHashPlaceholder}
                  maxLength={WA_LIMITS.signatureHash}
                  required
                  name={`app-${i}-hash`}
                  error={errors[`otp.app.${i}.signatureHash`]}
                />
              </div>
              {otp.apps.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<X size={14} />}
                  aria-label={T.removeApp}
                  onClick={() =>
                    setOtp({ apps: otp.apps.filter((_, j) => j !== i) })
                  }
                />
              )}
            </div>
          ))}
          <Button
            variant="outline"
            size="xs"
            icon={<Plus size={12} />}
            onClick={() =>
              setOtp({
                apps: [...otp.apps, { packageName: "", signatureHash: "" }],
              })
            }
            disabled={otp.apps.length >= WA_LIMITS.maxApps}
            disabledReason={T.maxApps}
            className={styles.full}
          >
            {T.addApp}
          </Button>
        </div>
      )}
    </section>
  );
}
