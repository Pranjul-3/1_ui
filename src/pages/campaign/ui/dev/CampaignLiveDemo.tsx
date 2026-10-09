import { RotateCcw } from "lucide-react";
import { CAMPAIGN_LIVE_DEMO_TEXT as T } from "@/shared/config/constants";
import { CAMPAIGN_LIST_ENDPOINT } from "@/shared/api/campaign";
import { apiEndpointKey, queryClient } from "@/shared/api/core";
import { campaignMockDb as db } from "@/shared/api/mocks/db/campaignMockDb";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { useToast } from "@/shared/slices";
import { Button, Tooltip } from "@/shared/ui/reusablecomponent";
import type { CampaignPageState } from "../CampaignPage.hook";
import styles from "../CampaignPage.module.scss";

// DEMO DATA ONLY — loaded only when the app runs on demo data outside a production build (see
// CampaignPage.view). One scenario: running campaigns complete while 12 new ones arrive, so "Show",
// the moved rows and the change list can be tried by hand. Delete this folder to drop it.

/** The seeded running campaign ("Flash sale – weekend", page 1 row 4). */
const RUNNING_ID = "cmp-seed-4";
const LATER_MS = 3_000;
const NEW_CAMPAIGNS = 12;

const refresh = () =>
  queryClient.refetchQueries({
    queryKey: apiEndpointKey(CAMPAIGN_LIST_ENDPOINT),
  });

export function CampaignLiveDemo({ page }: { page: CampaignPageState }) {
  const toast = useToast();

  // Two campaigns on page 1 are running; 3 s later both complete and 12 new arrive. "Show" then pushes
  // them to page 2, and the change list says where they went.
  const run = async () => {
    const second = db
      .list(CURRENT_TUC_ID)
      .find((c) => c.campaign_id !== RUNNING_ID);
    if (!second) return;
    db.demoSetStatus(RUNNING_ID, "Running");
    db.demoSetStatus(second.campaign_id, "Running");
    await refresh();
    page.setStatuses([]); // a clean view: both shown as Running, no changes yet
    toast.info(
      T.hints.showShiftsStart(
        db.get(RUNNING_ID).title ?? "",
        second.title ?? "",
      ),
    );
    window.setTimeout(() => {
      db.demoSetStatus(RUNNING_ID, "Completed");
      db.demoSetStatus(second.campaign_id, "Completed");
      for (let i = 1; i <= NEW_CAMPAIGNS; i++)
        db.checkName({
          id: "",
          title: `Demo campaign ${i}`,
          tuc_id: CURRENT_TUC_ID,
        });
      void refresh().then(() => toast.info(T.hints.showShiftsDone));
    }, LATER_MS);
  };

  return (
    <div className={styles.demo} aria-label={T.title} role="group">
      <span className={styles.demoTitle}>
        {T.title}
        <Tooltip isInfotip ariaLabel={T.title} content={T.info} />
      </span>
      <Button variant="outline" size="xs" onClick={() => void run()}>
        {T.showShifts}
      </Button>
      <Button
        variant="ghost"
        size="xs"
        icon={<RotateCcw size={12} />}
        onClick={() => window.location.reload()}
      >
        {T.reset}
      </Button>
    </div>
  );
}
