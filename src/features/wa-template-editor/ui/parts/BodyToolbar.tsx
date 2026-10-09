import { Bold, Braces, Code, Italic, Strikethrough } from "lucide-react";
import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Button, EmojiButton } from "@/shared/ui/reusablecomponent";
import type { WaTextFormat } from "@/entities/wa-template";
import styles from "../WaTemplateEditor.module.scss";

const FORMATS: Array<{ format: WaTextFormat; icon: typeof Bold }> = [
  { format: "bold", icon: Bold },
  { format: "italic", icon: Italic },
  { format: "strikethrough", icon: Strikethrough },
  { format: "monospace", icon: Code },
];

export interface BodyToolbarProps {
  onFormat: (format: WaTextFormat) => void;
  onAddVariable: () => void;
  onEmoji: (emoji: string) => void;
  addVariableDisabledReason?: string;
}

/** Bold / Italic / Strikethrough / Monospace | Add variable | Emoji (warcs RichTextToolbar). */
export function BodyToolbar({
  onFormat,
  onAddVariable,
  onEmoji,
  addVariableDisabledReason,
}: BodyToolbarProps) {
  return (
    <>
      {FORMATS.map(({ format, icon: Icon }) => (
        <Button
          key={format}
          variant="ghost"
          size="xs"
          icon={<Icon size={13} />}
          aria-label={T.format[format]}
          title={T.format[format]}
          onClick={() => onFormat(format)}
        />
      ))}
      <span className={styles.toolSeparator} aria-hidden />
      <Button
        variant="outline"
        size="xs"
        icon={<Braces size={12} />}
        onClick={onAddVariable}
        disabled={!!addVariableDisabledReason}
        disabledReason={addVariableDisabledReason}
      >
        {T.addVariable}
      </Button>
      <span className={styles.toolSeparator} aria-hidden />
      <EmojiButton onSelect={onEmoji} />
    </>
  );
}
