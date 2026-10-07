import { createContext, useContext, type ReactNode } from "react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Accordion } from "@/shared/ui/reusablecomponent";
import type { CAMPAIGN_STEPS } from "@/entities/campaign";
import styles from "../CampaignEditor.module.scss";

type Step = (typeof CAMPAIGN_STEPS)[number];

interface EditorSectionProps {
  section: Step;
  /** Closed with a lock until the title is checked (warcs AccordionSection isEnabled). */
  locked: boolean;
  /** Why it is locked (default: check the title first). */
  lockedReason?: string;
  /** Open state lives in the editor, so Launch can open the section with a problem. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Small content on the right of the header (e.g. a count chip). */
  aside?: ReactNode;
  children: ReactNode;
}

/** Preview mode: every section body is inert (shown, not editable); headers still open / close. */
export const EditorReadOnlyContext = createContext(false);

/** A campaign step as the shared Accordion (problems are shown one at a time as a toast on Launch / Schedule). */
export function EditorSection({
  section,
  locked,
  lockedReason = T.checkFirst,
  open,
  onOpenChange,
  aside,
  children,
}: EditorSectionProps) {
  const title = T.sections[section];
  const readOnly = useContext(EditorReadOnlyContext);
  return (
    <div data-section={section} data-locked={locked || undefined}>
      <Accordion
        title={title}
        toggleLabel={T.toggleSection(title)}
        info={T.subtitles[section]}
        aside={aside}
        locked={locked}
        lockedReason={lockedReason}
        open={open}
        onOpenChange={onOpenChange}
      >
        {readOnly ? (
          <div inert className={styles.readOnly}>
            {children}
          </div>
        ) : (
          children
        )}
      </Accordion>
    </div>
  );
}
