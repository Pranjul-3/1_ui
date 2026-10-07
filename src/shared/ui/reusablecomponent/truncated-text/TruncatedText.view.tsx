import { Tooltip } from "../tooltip";
import { TEXT_MAX_CHARS } from "./TruncatedText.config";
import { isTruncated, truncateText } from "./truncateText";

export interface TruncatedTextProps {
  text: string;
  /** Characters kept before "…". Default 20. */
  max?: number;
  className?: string;
}

/** Text cut to `max` characters with "…"; when cut, the full text is a tooltip on hover. */
export function TruncatedText({ text, max = TEXT_MAX_CHARS, className }: TruncatedTextProps) {
  if (!isTruncated(text, max)) return <span className={className}>{text}</span>;
  return (
    <Tooltip content={text}>
      <span className={className}>{truncateText(text, max)}</span>
    </Tooltip>
  );
}
