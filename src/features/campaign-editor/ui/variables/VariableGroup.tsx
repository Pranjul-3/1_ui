import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Chip } from "@/shared/ui/reusablecomponent";
import type { VariableGroup as Group, VariableItem } from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import type { VariableMappingState } from "../../model/useVariableMapping";
import { VariableRow } from "./VariableRow";
import styles from "./Variables.module.scss";

/** A light, collapsible group (Header / Body / Buttons / Card N) with its own mapped count. */
export function VariableGroup({
  editor,
  m,
  group,
  items,
}: {
  editor: CampaignEditorState;
  m: VariableMappingState;
  group: Group;
  items: VariableItem[];
}) {
  const [open, setOpen] = useState(true);
  const done = items.filter(m.filled).length;
  const label = T.vars.groups[group.part](group.card ?? 0);
  return (
    <div className={styles.group}>
      <button
        type="button"
        className={styles.groupHead}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <ChevronDown
          size={14}
          data-open={open || undefined}
          className={styles.groupChevron}
          aria-hidden
        />
        <span className={styles.groupTitle}>{label}</span>
        <Chip
          size="sm"
          tone={done === items.length ? "success" : "warning"}
          label={T.vars.count(done, items.length)}
          tooltip={T.vars.groupMapped}
        />
      </button>
      {open && (
        <div className={styles.rows}>
          {items.map((item) => (
            <VariableRow key={item.index} editor={editor} m={m} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
