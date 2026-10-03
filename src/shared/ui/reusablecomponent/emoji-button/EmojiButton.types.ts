export interface EmojiButtonProps {
  /** Called with the picked emoji (the picker closes after a pick). */
  onSelect: (emoji: string) => void;
  disabled?: boolean;
  /** Tooltip shown when disabled. */
  disabledReason?: string;
  className?: string;
}
