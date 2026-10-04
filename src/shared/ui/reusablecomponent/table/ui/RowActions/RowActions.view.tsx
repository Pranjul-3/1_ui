import { createPortal } from "react-dom";
import { ROW_ACTIONS_TEXT } from "@/shared/config/constants";
import { MoreVertical } from "lucide-react";
import { cx } from "@/shared/lib";
import { Button } from "../../../button";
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
      <Button
        ref={a.triggerRef}
        variant="ghost"
        size="sm"
        icon={<MoreVertical size={18} />}
        disabled={disabled}
        disabledReason={disabledReason}
        aria-label={ROW_ACTIONS_TEXT.trigger}
        aria-haspopup="menu"
        aria-expanded={a.isOpen}
        onClick={a.toggle}
      />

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
