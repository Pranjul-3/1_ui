import { useMemo, useState } from "react";
import { useCampaignDraft, type CampaignDraftState } from "@/shared/slices";

/** What counts as the user's work: everything except server results and the test dialog's scratch. */
const trackedOf = (draft: CampaignDraftState) =>
  JSON.stringify({
    ...draft,
    counts: null,
    processFailedKey: null,
    test: null,
  });

/**
 * True once the draft differs from how it was when the editor became ready (a new campaign started, a
 * saved one loaded, or a draft restored after a refresh). Taken once, while rendering — no effect.
 */
export function useUnsavedCampaign(ready: boolean) {
  const draft = useCampaignDraft();
  const current = useMemo(() => trackedOf(draft), [draft]);
  const [baseline, setBaseline] = useState<string | null>(null);
  if (baseline === null && ready) setBaseline(current);
  return baseline !== null && current !== baseline;
}
