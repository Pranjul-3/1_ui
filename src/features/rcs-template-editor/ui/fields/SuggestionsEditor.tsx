import { Plus } from "lucide-react";
import { useMemo } from "react";
import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { useDomainOptions } from "@/shared/api/domain-options";
import type { RcsSuggestion } from "@/shared/api/rcs-template";
import { Button, type DropdownOption } from "@/shared/ui/reusablecomponent";
import {
  RCS_LIMITS,
  newSuggestion,
  suggestionErrorKey,
} from "@/entities/rcs-template";
import type { SuggestionScope } from "../../lib/templateData";
import styles from "../RcsTemplateEditor.module.scss";
import { SuggestionFields } from "./SuggestionFields";

export interface SuggestionsEditorProps {
  scope: SuggestionScope;
  suggestions: RcsSuggestion[];
  errors: Record<string, string>;
  onChange: (suggestions: RcsSuggestion[]) => void;
}

/** Up to 4 suggestions for a message or a card. */
export function SuggestionsEditor({
  scope,
  suggestions,
  errors,
  onChange,
}: SuggestionsEditorProps) {
  const domains = useDomainOptions(CURRENT_TUC_ID);
  const domainOptions = useMemo<DropdownOption[]>(
    () => (domains.data ?? []).map((d) => ({ value: d, label: d })),
    [domains.data],
  );
  const canAdd = suggestions.length < RCS_LIMITS.maxSuggestions;

  return (
    <div className={styles.suggestions}>
      {suggestions.length === 0 && (
        <p className={styles.fieldHint}>{T.noSuggestions}</p>
      )}
      <div className={styles.suggestionGrid}>
        {suggestions.map((suggestion, i) => (
          <SuggestionFields
            key={i}
            index={i}
            suggestion={suggestion}
            fieldPrefix={`suggestions.${scope}`}
            errors={(field) => errors[suggestionErrorKey(scope, i, field)]}
            domainOptions={domainOptions}
            onChange={(next) =>
              onChange(suggestions.map((s, j) => (j === i ? next : s)))
            }
            onRemove={() => onChange(suggestions.filter((_, j) => j !== i))}
          />
        ))}
      </div>
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => onChange([...suggestions, newSuggestion()])}
        disabled={!canAdd}
        disabledReason={T.maxSuggestions(RCS_LIMITS.maxSuggestions)}
        className={styles.addButton}
      >
        {T.addSuggestion}
      </Button>
    </div>
  );
}
