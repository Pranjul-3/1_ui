import { BUTTON_TEXT, RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Dropdown, TEXT_MAX_CHARS } from "@/shared/ui/reusablecomponent";
import type { RcsSenderState } from "../model/useRcsSender";
import styles from "./RcsSenderSelect.module.scss";

export interface RcsSenderSelectProps {
  sender: RcsSenderState;
  errors?: { senderProfile?: string; messageType?: string };
  disabled?: boolean;
  required?: boolean;
  /** Toolbar look (e.g. inside a table header): side by side, no labels above (they become the placeholders), long options cut with a tooltip. */
  compact?: boolean;
  className?: string;
}

/** Sender profile + message type pickers (shared by the template list and the editor). */
export function RcsSenderSelect({
  sender,
  errors,
  disabled,
  required,
  compact,
  className,
}: RcsSenderSelectProps) {
  return (
    <div className={cx(styles.root, compact && styles.compact, className)}>
      <Dropdown
        label={compact ? undefined : T.senderProfile}
        placeholder={compact ? T.senderProfile : T.selectPlaceholder}
        labelMaxChars={compact ? TEXT_MAX_CHARS : undefined}
        name="sender-profile"
        options={sender.profileOptions}
        value={sender.profileName}
        onChange={sender.selectProfile}
        searchable
        clearable={false}
        required={required}
        disabled={disabled || sender.isLoading}
        disabledReason={disabled ? T.senderLocked : BUTTON_TEXT.loading}
        error={errors?.senderProfile}
      />
      <Dropdown
        label={compact ? undefined : T.messageType}
        placeholder={compact ? T.messageType : T.selectPlaceholder}
        labelMaxChars={compact ? TEXT_MAX_CHARS : undefined}
        name="message-type"
        options={sender.messageTypeOptions}
        value={
          sender.messageTypeId !== null ? String(sender.messageTypeId) : null
        }
        onChange={(value) =>
          sender.selectMessageType(value ? Number(value) : null)
        }
        clearable={false}
        required={required}
        disabled={disabled || !sender.profileName}
        disabledReason={disabled ? T.senderLocked : T.selectProfileFirst}
        error={errors?.messageType}
      />
    </div>
  );
}
