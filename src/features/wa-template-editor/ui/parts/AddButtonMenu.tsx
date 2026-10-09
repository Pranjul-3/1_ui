import { ChevronDown, Plus } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Button, Popover } from "@/shared/ui/reusablecomponent";
import type { WaAddableButtonType } from "@/entities/wa-template";
import styles from "../WaTemplateEditor.module.scss";

const MENU_WIDTH = 280;
const MENU_MAX_HEIGHT = 360;

export interface AddButtonMenuProps {
  quickReply: WaAddableButtonType[];
  callToAction: WaAddableButtonType[];
  disabledTypes: WaAddableButtonType[];
  /** Why the whole menu is off (max buttons / contact info), or undefined. */
  blockedReason?: string;
  onAdd: (type: WaAddableButtonType) => void;
}

/** "Add button" with the warcs option list (grouped, with maximums). */
export function AddButtonMenu({
  quickReply,
  callToAction,
  disabledTypes,
  blockedReason,
  onAdd,
}: AddButtonMenuProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  const notes = T.buttonOptionNotes as Partial<
    Record<WaAddableButtonType, string>
  >;
  const item = (type: WaAddableButtonType) => {
    const disabled = disabledTypes.includes(type);
    return (
      <button
        key={type}
        type="button"
        role="menuitem"
        className={styles.addMenuItem}
        disabled={disabled}
        title={disabled ? T.buttonOptionDisabled : undefined}
        onClick={() => {
          onAdd(type);
          setOpen(false);
        }}
      >
        <span>{T.buttonOptions[type]}</span>
        {notes[type] && <small>{notes[type]}</small>}
      </button>
    );
  };

  return (
    <>
      <Button
        ref={anchorRef}
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        iconRight={<ChevronDown size={14} />}
        onClick={() => setOpen((o) => !o)}
        disabled={!!blockedReason}
        disabledReason={blockedReason}
        aria-haspopup="menu"
        aria-expanded={open}
        className={styles.addMenuWrap}
      >
        {T.addButton}
      </Button>
      <Popover
        open={open}
        onClose={close}
        anchorRef={anchorRef}
        role="menu"
        ariaLabel={T.addButton}
        width={MENU_WIDTH}
        maxHeight={MENU_MAX_HEIGHT}
        className={styles.addMenu}
      >
        {quickReply.length > 0 && (
          <p className={styles.addMenuGroup}>{T.quickReplies}</p>
        )}
        {quickReply.map(item)}
        {callToAction.length > 0 && (
          <p className={styles.addMenuGroup}>{T.callToAction}</p>
        )}
        {callToAction.map(item)}
      </Popover>
    </>
  );
}
