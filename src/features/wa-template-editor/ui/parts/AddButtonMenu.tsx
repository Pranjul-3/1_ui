import { ChevronDown, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { useFloatingPosition } from "@/shared/lib/useFloatingPosition";
import { Button } from "@/shared/ui/reusablecomponent";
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
export function AddButtonMenu({ quickReply, callToAction, disabledTypes, blockedReason, onAdd }: AddButtonMenuProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const position = useFloatingPosition(anchorRef, menuRef, { open, maxHeight: MENU_MAX_HEIGHT, minWidth: MENU_WIDTH });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !anchorRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const notes = T.buttonOptionNotes as Partial<Record<WaAddableButtonType, string>>;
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
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            className={styles.addMenu}
            style={{ left: position?.left ?? 0, top: position?.top, bottom: position?.bottom, maxHeight: position?.maxHeight, visibility: position ? "visible" : "hidden" }}
          >
            {quickReply.length > 0 && <p className={styles.addMenuGroup}>{T.quickReplies}</p>}
            {quickReply.map(item)}
            {callToAction.length > 0 && <p className={styles.addMenuGroup}>{T.callToAction}</p>}
            {callToAction.map(item)}
          </div>,
          document.body,
        )}
    </>
  );
}
