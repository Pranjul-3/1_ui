import type { ReactNode } from "react";
import { FileSpreadsheet, FileText } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Button, Tooltip } from "@/shared/ui/reusablecomponent";
import styles from "./Recipients.module.scss";

// Small pieces shared by the include and exclude file rows.

type FileKind = keyof typeof T.fileTypes;

const kindOf = (name: string): FileKind => {
  const ext = name.split(".").pop()?.toLowerCase();
  return ext === "csv" || ext === "xlsx" || ext === "txt" ? ext : "other";
};

/** File-type symbol: page icon with a coloured label (CSV blue, XLS green, TXT grey). */
export function FileBadge({ name }: { name: string }) {
  const kind = kindOf(name);
  return (
    <span className={styles.badge} data-kind={kind} aria-hidden>
      {kind === "xlsx" ? (
        <FileSpreadsheet size={22} strokeWidth={1.5} />
      ) : (
        <FileText size={22} strokeWidth={1.5} />
      )}
      <span className={styles.badgeLabel}>{T.fileTypes[kind]}</span>
    </span>
  );
}

interface IconActionProps {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  /** Set = disabled, shown as the tooltip. */
  disabledReason?: string;
  danger?: boolean;
}

/** One icon in an action pill: the shared Button (ghost, icon-only) with its label as a tooltip. */
export function IconAction({
  label,
  icon,
  onClick,
  disabledReason,
  danger,
}: IconActionProps) {
  return (
    <Tooltip content={label} disabled={!!disabledReason}>
      <Button
        variant="ghost"
        size="xs"
        shape="pill"
        icon={icon}
        aria-label={label}
        onClick={onClick}
        disabled={!!disabledReason}
        disabledReason={disabledReason}
        className={styles.actionBtn}
        data-tone={danger ? "danger" : undefined}
      />
    </Tooltip>
  );
}
