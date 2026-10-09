import { Braces } from "lucide-react";
import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  Button,
  EmojiButton,
  FieldFooter,
  TextField,
} from "@/shared/ui/reusablecomponent";
import {
  RCS_LIMITS,
  RCS_VARIABLE_TOKEN,
  countVariables,
  effectiveLength,
  insertText,
  insertVariable,
} from "@/entities/rcs-template";
import styles from "../RcsTemplateEditor.module.scss";

export interface VariableTextFieldProps {
  /** Also the `data-field` key used to scroll to the field on errors. */
  fieldKey: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  limit: number;
  multiline?: boolean;
  required?: boolean;
  error?: string;
}

/** Text with `[variables]`: each variable counts as 10 characters (warcs bracket counting). */
export function VariableTextField({
  fieldKey,
  label,
  value,
  onChange,
  limit,
  multiline,
  required,
  error,
}: VariableTextFieldProps) {
  const cursor = () => {
    const el = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      `[data-field="${CSS.escape(fieldKey)}"] input, [data-field="${CSS.escape(fieldKey)}"] textarea`,
    );
    return el && el.selectionStart !== null && el.selectionEnd !== null
      ? { start: el.selectionStart, end: el.selectionEnd }
      : null;
  };
  const addVariable = () => {
    const next = insertVariable(value, RCS_VARIABLE_TOKEN, cursor(), limit);
    if (next !== null) onChange(next);
  };
  const addEmoji = (emoji: string) => {
    const next = insertText(value, emoji, cursor(), limit);
    if (next !== null) onChange(next);
  };

  const shared = {
    label,
    value,
    onChange,
    required,
    error,
    maxLength: limit,
    countLength: effectiveLength,
  };

  return (
    <div data-field={fieldKey} className={styles.variableField}>
      {multiline ? (
        <TextField {...shared} isTextbox rows={4} autoResize />
      ) : (
        <TextField {...shared} />
      )}
      <FieldFooter count={effectiveLength(value)} max={limit}>
        <Button
          variant="outline"
          size="xs"
          icon={<Braces size={12} />}
          onClick={addVariable}
          disabled={countVariables(value) >= RCS_LIMITS.maxVariables}
          disabledReason={T.variableHelp(RCS_LIMITS.maxVariables)}
        >
          {T.addVariable}
        </Button>
        <span className={styles.toolSeparator} aria-hidden />
        <EmojiButton
          onSelect={addEmoji}
          disabled={effectiveLength(value) >= limit}
          disabledReason={T.limitReached}
        />
      </FieldFooter>
    </div>
  );
}
