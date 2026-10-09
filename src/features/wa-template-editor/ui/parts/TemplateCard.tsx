import { MessageSquareText } from "lucide-react";
import {
  WA_CATEGORY_LABELS,
  WA_EDITOR_TEXT as T,
} from "@/shared/config/constants";
import { Chip } from "@/shared/ui/reusablecomponent";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";
import { waCategoryTone } from "@/entities/wa-template";

/** Name · language · category · type at the top of the editor (warcs TemplateCard). */
export function TemplateCard({ editor: e }: { editor: WaTemplateEditorState }) {
  return (
    <div className={styles.summary}>
      <span className={styles.summaryIcon}>
        <MessageSquareText size={18} aria-hidden />
      </span>
      <span className={styles.summaryText}>
        <strong>{e.draft.name || T.card.yourTemplateName}</strong>
        <small>{e.languageLabel}</small>
      </span>
      <span className={styles.summaryChips}>
        <Chip
          label={WA_CATEGORY_LABELS[e.draft.category]}
          tone={waCategoryTone(e.draft.category)}
          size="sm"
        />
        <Chip label={e.draft.templateType} tone="neutral" size="sm" />
        {e.wabaId && <Chip label={e.wabaId} tone="info" size="sm" />}
      </span>
    </div>
  );
}
