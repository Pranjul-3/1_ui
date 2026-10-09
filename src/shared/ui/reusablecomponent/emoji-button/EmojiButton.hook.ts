import { useEffect, useRef, useState } from "react";
import { useFloatingPosition } from "@/shared/lib/useFloatingPosition";
import { EMOJI_PICKER_HEIGHT, EMOJI_PICKER_WIDTH } from "./EmojiButton.config";
import type { EmojiButtonProps } from "./EmojiButton.types";

export function useEmojiButton({ onSelect }: EmojiButtonProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const position = useFloatingPosition(anchorRef, panelRef, {
    open,
    maxHeight: EMOJI_PICKER_HEIGHT,
    minWidth: EMOJI_PICKER_WIDTH,
  });

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !panelRef.current?.contains(target) &&
        !anchorRef.current?.contains(target)
      )
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return {
    open,
    toggle: () => setOpen((o) => !o),
    anchorRef,
    panelRef,
    position,
    pick: (emoji: string) => {
      onSelect(emoji);
      setOpen(false);
    },
  };
}
