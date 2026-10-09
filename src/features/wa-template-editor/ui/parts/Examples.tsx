import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { TextField } from "@/shared/ui/reusablecomponent";
import type { WaParameterFormat } from "@/entities/wa-template";
import styles from "../WaTemplateEditor.module.scss";

export interface ExamplesProps {
  hint: string;
  examples: Record<string, string>;
  format: WaParameterFormat;
  fieldKey: string;
  error?: string;
  onChange: (name: string, value: string) => void;
}

/** One sample value per variable, e.g. {{1}} → "Asha" (Meta needs them to review the template). */
export function Examples({
  hint,
  examples,
  format,
  fieldKey,
  error,
  onChange,
}: ExamplesProps) {
  const names = Object.keys(examples);
  if (!names.length) return null;
  return (
    <div className={styles.examples} data-field={fieldKey}>
      <p className={styles.fieldHint}>{hint}</p>
      {names.map((name) => {
        const label = format === "NAMED" ? name : `{{${name}}}`;
        return (
          <div key={name} className={styles.exampleRow}>
            <span className={styles.exampleName}>{label}</span>
            <TextField
              value={examples[name]}
              onChange={(value) => onChange(name, value)}
              placeholder={T.exampleFor(label)}
              name={`${fieldKey}-${name}`}
              error={error && !examples[name].trim() ? error : undefined}
            />
          </div>
        );
      })}
    </div>
  );
}
