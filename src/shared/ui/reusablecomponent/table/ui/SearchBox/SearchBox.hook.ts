import { useCallback, useRef, useState } from "react";
import { useClickOutside } from "@/shared/lib";
import type { SearchBoxProps } from "./SearchBox.types";

export function useSearchBox({
  value,
  onChange,
  suggestions = [],
  onSuggestionSelect,
  minCharsForSuggestions = 2,
}: SearchBoxProps) {
  const [isOpen, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useClickOutside([containerRef], close, isOpen);

  const longEnough = (text: string) => text.length >= minCharsForSuggestions;
  const visibleSuggestions = suggestions.filter((s) =>
    s.toLowerCase().includes(value.toLowerCase()),
  );

  const handleChange = (next: string) => {
    onChange(next);
    setOpen(longEnough(next));
  };

  const handleFocus = () => setOpen(longEnough(value));

  const handleSelect = (suggestion: string) => {
    onChange(suggestion);
    onSuggestionSelect?.(suggestion);
    setOpen(false);
  };

  return {
    containerRef,
    showSuggestions: isOpen && visibleSuggestions.length > 0,
    visibleSuggestions,
    handleChange,
    handleFocus,
    handleSelect,
    close,
  };
}
