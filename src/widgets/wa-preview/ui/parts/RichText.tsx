import { cx } from "@/shared/lib";
import { formatWhatsAppText } from "../../lib/formatText";
import styles from "../WaPreview.module.scss";

/** WhatsApp-formatted text; variables show their example (or {{name}} when there is none). */
export function RichText({ text, examples, className }: { text: string; examples?: Record<string, string>; className?: string }) {
  return (
    <span className={className}>
      {formatWhatsAppText(text, examples).map((t, i) =>
        t.kind === "variable" ? (
          <mark key={i} className={cx(styles.variable, !t.example && styles.variableEmpty)}>
            {t.example || `{{${t.name}}}`}
          </mark>
        ) : (
          <span
            key={i}
            className={cx(t.bold && styles.bold, t.italic && styles.italic, t.strike && styles.strike, t.mono && styles.mono)}
          >
            {t.text}
          </span>
        ),
      )}
    </span>
  );
}
