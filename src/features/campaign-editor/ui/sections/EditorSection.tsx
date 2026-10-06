import type { ReactNode } from "react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Accordion } from "@/shared/ui/reusablecomponent";
import type { CAMPAIGN_STEPS } from "@/entities/campaign";
import styles from "../CampaignEditor.module.scss";

type Step = (typeof CAMPAIGN_STEPS)[number];

interface EditorSectionProps {
  section: Step;
  issues: string[];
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

/** A campaign step as the shared Accordion, with its launch issues listed under it. */
export function EditorSection({
  section,
  issues,
  locked,
  lockedReason = T.checkFirst,
  open,
  onOpenChange,
  aside,
  children,
}: EditorSectionProps) {
  const title = T.sections[section];
  return (
    <div data-section={section} data-locked={locked || undefined}>
      <Accordion
        title={title}
        toggleLabel={T.toggleSection(title)}
        info={T.subtitles[section]}
        aside={aside}
        count={issues.length}
        invalid={issues.length > 0}
        locked={locked}
        lockedReason={lockedReason}
        open={open}
        onOpenChange={onOpenChange}
        footer={
          issues.length > 0 && (
            <ul className={styles.issues}>
              {issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          )
        }
      >
        {children}
      </Accordion>
    </div>
  );
}
