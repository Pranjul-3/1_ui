import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Checkbox, FieldFooter, TextField } from "@/shared/ui/reusablecomponent";
import { WA_LIMITS } from "@/entities/wa-template";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

/** Limited-time offer text (max 16) + expiration (warcs WhatsAppLimitedTimeOffer). */
export function LtoSection({ editor: e }: { editor: WaTemplateEditorState }) {
  const { draft, dispatch, errors } = e;
  return (
    <section className={styles.section}>
      <div>
        <h3 className={styles.sectionTitle}>{T.sections.lto}</h3>
        <p className={styles.sectionSubtitle}>{T.sections.ltoSubtitle}</p>
      </div>
      <div data-field="lto">
        <TextField
          label={T.ltoText}
          value={draft.lto.text}
          onChange={(text) => dispatch({ type: "setLto", patch: { text } })}
          placeholder={T.ltoTextPlaceholder}
          maxLength={WA_LIMITS.ltoText}
          required
          name="lto-text"
          error={errors.lto}
        />
        <FieldFooter count={draft.lto.text.length} max={WA_LIMITS.ltoText} />
      </div>
      <Checkbox
        label={T.ltoHasExpiration}
        description={T.ltoHasExpirationHint}
        checked={draft.lto.hasExpiration}
        onChange={(hasExpiration) => dispatch({ type: "setLto", patch: { hasExpiration } })}
        name="lto-expiration"
      />
    </section>
  );
}
