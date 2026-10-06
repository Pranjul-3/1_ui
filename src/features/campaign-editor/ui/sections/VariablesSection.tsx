import { Search } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { TextField } from "@/shared/ui/reusablecomponent";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { useVariableMapping } from "../../model/useVariableMapping";
import { VariableGroup } from "../variables/VariableGroup";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";
import vStyles from "../variables/Variables.module.scss";

/** Search appears once a template has more variables than this. */
const SEARCH_FROM = 6;

/** Variable mapping that stays light with many variables: search (when many), then collapsible groups (each with its mapped count) of one-line rows. */
export function VariablesSection({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const m = useVariableMapping(e);

  return (
    <EditorSection
      section="variables"
      issues={e.issuesOf("variables")}
      locked={e.sectionsLocked}
      open={e.isSectionOpen("variables")}
      onOpenChange={(o) => e.setSectionOpen("variables", o)}
    >
      {!e.draft.template.id ? (
        <p className={styles.notice}>{T.templateFirst}</p>
      ) : !m.total ? (
        <p className={styles.notice}>{T.noVariables}</p>
      ) : (
        <div className={vStyles.mapping}>
          {m.total > SEARCH_FROM && (
            <div className={vStyles.toolbar}>
              <span className={vStyles.search}>
                <TextField
                  value={m.query}
                  onChange={m.setQuery}
                  placeholder={T.vars.search}
                  leftIcon={<Search size={14} />}
                  clearable
                  name="variable-search"
                />
              </span>
            </div>
          )}

          <div className={vStyles.groups}>
            {m.groups.length === 0 ? (
              <p className={styles.notice}>{T.vars.noneMatch}</p>
            ) : (
              m.groups.map(({ group, items }) => (
                <VariableGroup
                  key={group.key}
                  editor={e}
                  m={m}
                  group={group}
                  items={items}
                />
              ))
            )}
          </div>
        </div>
      )}
    </EditorSection>
  );
}
