import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { campaignDraftActions as A, type CampaignVariableMode } from "@/shared/slices";
import { Dropdown, SegmentedControl, TextField } from "@/shared/ui/reusablecomponent";
import { primaryFile } from "@/entities/campaign";
import { columnOptions } from "../../lib/columns";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

const MODES: CampaignVariableMode[] = ["column", "static"];

export function VariablesSection({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, dispatch } = e;
  const primary = primaryFile(draft);
  const isPhonebook = draft.method === "phonebook";
  const columns = !isPhonebook && primary?.status === "ready" ? columnOptions(primary.columns) : [];
  const named = draft.template.slots.map((slot, index) => ({ slot, index })).filter(({ slot }) => !!slot.variable);

  return (
    <EditorSection section="variables" issues={e.issuesOf("variables")} locked={e.sectionsLocked}>
      {!draft.template.id ? (
        <p className={styles.notice}>{T.templateFirst}</p>
      ) : !named.length ? (
        <p className={styles.notice}>{T.noVariables}</p>
      ) : (
        <div>
          {named.map(({ slot, index }) => {
            const v = draft.variables[index];
            if (!v) return null;
            const set = (patch: Parameters<typeof A.variableChanged>[0]["patch"]) => dispatch(A.variableChanged({ index, patch }));
            return (
              <div key={slot.placeHolder ?? index} className={styles.variable}>
                <span className={styles.variableName}>
                  <strong>{T.variable(slot.variable ?? "")}</strong>
                  <small>{T.variableWhere(slot.componentType, slot.parameterType)}</small>
                </span>
                <SegmentedControl
                  size="sm"
                  ariaLabel={T.variable(slot.variable ?? "")}
                  value={v.mode}
                  onChange={(mode) => set({ mode })}
                  options={MODES.map((m) => ({ value: m, label: m === "column" ? T.fromColumn : T.fixedText }))}
                />
                {v.mode === "column" ? (
                  <Dropdown
                    placeholder={T.columnPlaceholder}
                    options={columns}
                    value={v.column !== null ? String(v.column) : null}
                    onChange={(c) => set({ column: c === null ? null : Number(c) })}
                    disabled={!columns.length}
                    disabledReason={isPhonebook ? T.phonebookFixedOnly : T.primaryFirst}
                    name={`variable-column-${index}`}
                  />
                ) : (
                  <TextField value={v.value} onChange={(value) => set({ value })} placeholder={T.valuePlaceholder} name={`variable-value-${index}`} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </EditorSection>
  );
}
