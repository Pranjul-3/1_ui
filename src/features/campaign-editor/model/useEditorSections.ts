import { useState } from "react";
import { CAMPAIGN_STEPS, type CampaignSection } from "@/entities/campaign";

/** Which sections are open (view-only, so local). Preview opens every section. */
export function useEditorSections(allOpen: boolean) {
  const [open, setOpen] = useState<ReadonlySet<CampaignSection>>(
    () => new Set(allOpen ? CAMPAIGN_STEPS : []),
  );
  const setSectionOpen = (section: CampaignSection, isOpen: boolean) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (isOpen) next.add(section);
      else next.delete(section);
      return next;
    });
  return {
    isSectionOpen: (section: CampaignSection) => open.has(section),
    setSectionOpen,
  };
}
