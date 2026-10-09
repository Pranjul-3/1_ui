import { Smile } from "lucide-react";
import { lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { EMOJI_TEXT } from "@/shared/config/constants";
import { Button } from "../button";
import { EMOJI_PICKER_HEIGHT, EMOJI_PICKER_WIDTH } from "./EmojiButton.config";
import { useEmojiButton } from "./EmojiButton.hook";
import type { EmojiButtonProps } from "./EmojiButton.types";
import styles from "./EmojiButton.module.scss";

// The picker is large: loaded only the first time it is opened.
const Picker = lazy(() => import("emoji-picker-react"));

/** "Emoji" button that opens an emoji picker and returns the chosen emoji. */
export function EmojiButton(props: EmojiButtonProps) {
  const { disabled, disabledReason, className } = props;
  const e = useEmojiButton(props);

  return (
    <>
      <Button
        ref={e.anchorRef}
        variant="outline"
        size="xs"
        icon={<Smile size={12} />}
        onClick={e.toggle}
        disabled={disabled}
        disabledReason={disabledReason}
        aria-expanded={e.open}
        aria-haspopup="dialog"
        className={className}
      >
        {EMOJI_TEXT.button}
      </Button>
      {e.open &&
        createPortal(
          <div
            ref={e.panelRef}
            role="dialog"
            aria-label={EMOJI_TEXT.dialog}
            className={styles.panel}
            style={{
              left: e.position?.left ?? 0,
              top: e.position?.top,
              bottom: e.position?.bottom,
              visibility: e.position ? "visible" : "hidden",
            }}
          >
            <Suspense
              fallback={<p className={styles.loading}>{EMOJI_TEXT.loading}</p>}
            >
              <Picker
                width={EMOJI_PICKER_WIDTH}
                height={Math.min(
                  EMOJI_PICKER_HEIGHT,
                  e.position?.maxHeight ?? EMOJI_PICKER_HEIGHT,
                )}
                lazyLoadEmojis
                previewConfig={{ showPreview: false }}
                onEmojiClick={(data) => e.pick(data.emoji)}
              />
            </Suspense>
          </div>,
          document.body,
        )}
    </>
  );
}
