import {
  WA_EDITOR_TEXT as T,
  WA_LANGUAGE_OPTIONS,
} from "@/shared/config/constants";
import {
  Dropdown,
  FieldFooter,
  TextField,
} from "@/shared/ui/reusablecomponent";
import {
  WA_LIMITS,
  sanitizeTemplateName,
  validateTemplateName,
} from "@/entities/wa-template";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

const LANGUAGES = WA_LANGUAGE_OPTIONS.map((o) => ({
  value: o.value,
  label: o.label,
}));

/** Name (letters, numbers, underscores; lower-cased as typed) + language. */
export function NameLanguageSection({
  editor: e,
}: {
  editor: WaTemplateEditorState;
}) {
  const { draft, dispatch } = e;
  const liveError = draft.name ? validateTemplateName(draft.name) : null;

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{T.sections.template}</h3>
      <div className={styles.grid2}>
        <div data-field="name">
          <TextField
            label={T.name}
            info={T.nameHint}
            placeholder={T.namePlaceholder}
            value={draft.name}
            onChange={(value) =>
              dispatch({
                type: "patch",
                patch: { name: sanitizeTemplateName(value) },
              })
            }
            maxLength={WA_LIMITS.name}
            required
            readOnly={e.isEdit}
            name="template-name"
            error={e.errors.name ?? liveError ?? undefined}
          />
          <FieldFooter count={draft.name.length} max={WA_LIMITS.name} />
        </div>
        <Dropdown
          label={T.language}
          placeholder={T.languagePlaceholder}
          options={LANGUAGES}
          value={draft.language}
          onChange={(value) =>
            value && dispatch({ type: "patch", patch: { language: value } })
          }
          searchable
          clearable={false}
          required
          name="template-language"
        />
      </div>
    </section>
  );
}
