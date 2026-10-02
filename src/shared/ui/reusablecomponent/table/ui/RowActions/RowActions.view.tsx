import { createPortal } from "react-dom";
import { ROW_ACTIONS_TEXT } from "@/shared/config/constants";
import { MoreVertical } from "lucide-react";
import { cx } from "@/shared/lib";
import { MENU_WIDTH } from "./RowActions.config";
import { useRowActions } from "./RowActions.hook";
import type { RowActionsProps } from "./RowActions.types";
import styles from "./RowActions.module.scss";

export function RowActions<TRecord>({
  record,
  actions,
  disabled = false,
  disabledReason = ROW_ACTIONS_TEXT.disabled,
}: RowActionsProps<TRecord>) {
  const a = useRowActions(record);

  if (actions.length === 0) return null;

  return (
    <>
      <button
        ref={a.triggerRef}
        type="button"
        className={styles.trigger}
        disabled={disabled}
        title={disabled ? disabledReason : ROW_ACTIONS_TEXT.trigger}
        aria-label={ROW_ACTIONS_TEXT.trigger}
        aria-haspopup="menu"
        aria-expanded={a.isOpen}
        onClick={a.toggle}
      >
        <MoreVertical size={20} />
      </button>

      {a.isOpen &&
        createPortal(
          <div
            ref={a.menuRef}
            role="menu"
            className={styles.menu}
            style={{ ...a.position, width: MENU_WIDTH }}
          >
            {actions.map((action) => (
              <button
                key={action.key}
                type="button"
                role="menuitem"
                disabled={action.disabled}
                className={cx(styles.item, action.tone && styles[action.tone])}
                onClick={() => a.select(action)}
              >
                {action.icon}
                <span>{action.label}</span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
