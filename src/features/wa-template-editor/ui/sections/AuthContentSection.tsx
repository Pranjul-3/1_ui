import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Checkbox, TextField } from "@/shared/ui/reusablecomponent";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

/** Authentication content options: security recommendation + code expiry (warcs ContentOptions). */
export function AuthContentSection({
  editor: e,
}: {
  editor: WaTemplateEditorState;
}) {
  const { draft, dispatch, errors } = e;
  const { otp } = draft;
  const setOtp = (patch: Partial<typeof otp>) =>
    dispatch({ type: "setOtp", patch });
  return (
    <section className={styles.section}>
      <div>
        <h3 className={styles.sectionTitle}>{T.sections.authContent}</h3>
        <p className={styles.sectionSubtitle}>
          {T.sections.authContentSubtitle}
        </p>
      </div>
      <Checkbox
        label={T.securityRecommendation}
        description={T.securityRecommendationText}
        checked={otp.securityRecommendation}
        onChange={(securityRecommendation) =>
          setOtp({ securityRecommendation })
        }
        name="security-recommendation"
      />
      <Checkbox
        label={T.expirationTime}
        description={T.expirationTimeHint}
        checked={otp.expirationEnabled}
        onChange={(expirationEnabled) => setOtp({ expirationEnabled })}
        name="code-expiration"
      />
      {otp.expirationEnabled && (
        <div className={styles.inlineNumber} data-field="otp.expiration">
          <span>{T.expiresIn}</span>
          <TextField
            type="number"
            value={otp.expirationMinutes ? String(otp.expirationMinutes) : ""}
            onChange={(value) =>
              setOtp({ expirationMinutes: Number(value) || 0 })
            }
            name="code-expiration-minutes"
            error={errors["otp.expiration"]}
          />
          <span>{T.minutes}</span>
        </div>
      )}
    </section>
  );
}
