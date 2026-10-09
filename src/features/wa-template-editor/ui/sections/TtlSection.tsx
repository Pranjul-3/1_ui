import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { TextField, Toggle, Tooltip } from "@/shared/ui/reusablecomponent";
import { cx } from "@/shared/lib";
import { WA_TTL_RULES } from "@/entities/wa-template";
import { formatDuration } from "../../lib/formatDuration";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

const SHOW_DURATION_FROM = 60;

/** Message validity period (warcs MessageValidityPeriod); the category default is not sent. */
export function TtlSection({ editor: e }: { editor: WaTemplateEditorState }) {
  const { draft, dispatch, errors } = e;
  const rules = WA_TTL_RULES[draft.category];
  const seconds = Number(draft.ttl.seconds);
  return (
    <section className={styles.section}>
      <div>
        <h3 className={cx(styles.sectionTitle, styles.titleWithTip)}>
          {T.sections.ttl}
          <Tooltip isInfotip ariaLabel={T.sections.ttl} content={T.tips.ttl} />
        </h3>
        <p className={styles.sectionSubtitle}>{T.sections.ttlSubtitle}</p>
      </div>
      <Toggle
        label={T.ttlToggle}
        checked={draft.ttl.enabled}
        onChange={(enabled) =>
          dispatch({
            type: "setTtl",
            patch: {
              enabled,
              ...(enabled ? { seconds: String(rules.default) } : {}),
            },
          })
        }
      />
      <p className={styles.fieldHint}>
        {T.ttlDefault(formatDuration(rules.default))}
      </p>
      {draft.ttl.enabled && (
        <div data-field="ttl">
          <TextField
            type="number"
            label={T.ttlInput}
            value={draft.ttl.seconds}
            onChange={(value) =>
              dispatch({ type: "setTtl", patch: { seconds: value } })
            }
            placeholder={T.ttlRange(rules.min, rules.max)}
            helperText={T.ttlRange(rules.min, rules.max)}
            name="ttl-seconds"
            error={errors.ttl}
          />
          {seconds > SHOW_DURATION_FROM && (
            <span className={styles.ttlValue}>{formatDuration(seconds)}</span>
          )}
        </div>
      )}
      {draft.category === "AUTHENTICATION" && (
        <p className={styles.infoNote}>{T.ttlAuthNote}</p>
      )}
      {draft.category === "UTILITY" && draft.ttl.enabled && (
        <p className={styles.warningNote}>{T.ttlUtilityNote}</p>
      )}
    </section>
  );
}
