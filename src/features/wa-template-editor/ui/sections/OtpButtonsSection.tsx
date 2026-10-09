import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { FieldFooter, TextField } from "@/shared/ui/reusablecomponent";
import { WA_LIMITS } from "@/entities/wa-template";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

/** Autofill + copy code button texts, 1–25 characters (warcs OtpAuthButtonInput). */
export function OtpButtonsSection({
  editor: e,
}: {
  editor: WaTemplateEditorState;
}) {
  const { draft, dispatch, errors } = e;
  const { otp } = draft;
  const field = (key: "autofillText" | "copyCodeText", label: string) => (
    <div data-field={`otp.${key}`}>
      <TextField
        label={label}
        value={otp[key]}
        onChange={(value) =>
          dispatch({ type: "setOtp", patch: { [key]: value } })
        }
        maxLength={WA_LIMITS.otpButtonText}
        required
        name={`otp-${key}`}
        error={errors[`otp.${key}`]}
      />
      <FieldFooter count={otp[key].length} max={WA_LIMITS.otpButtonText} />
    </div>
  );
  return (
    <section className={styles.section}>
      <div>
        <h3 className={styles.sectionTitle}>{T.sections.otpButtons}</h3>
        <p className={styles.sectionSubtitle}>
          {T.sections.otpButtonsSubtitle}
        </p>
      </div>
      <div className={styles.grid2}>
        {otp.delivery !== "copy-code" && field("autofillText", T.autofillText)}
        {field("copyCodeText", T.copyCodeText)}
      </div>
    </section>
  );
}
