import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import { ChangesNotice, LiveStatus } from "@/shared/ui/reusablecomponent";
import type { CampaignPageState } from "./CampaignPage.hook";
import styles from "./CampaignPage.module.scss";

/**
 * Right after "1-10 of 24 items": the list's live state (shared LiveStatus) and, only while shown
 * campaigns changed status, "2 status changes · View ›" with Go to each (shared ChangesNotice).
 */
export function LiveFooter({ page: p }: { page: CampaignPageState }) {
  const label =
    p.liveState === "failed"
      ? T.changes.footerFailed
      : p.liveState === "on"
        ? T.changes.footerLive
        : T.changes.footerIdle;

  return (
    <span className={styles.footerLive}>
      <LiveStatus state={p.liveState} label={label} tooltip={p.liveText} />
      <ChangesNotice
        label={T.changes.footerCount(p.changes.length)}
        listLabel={T.changes.title}
        onGo={p.goToChange}
        items={p.changes.map((c) => ({
          id: c.id,
          title: c.title,
          detail: `${T.changes.fromTo(T.statuses[c.from], T.statuses[c.to])} · ${T.changes.page(c.page)}`,
        }))}
      />
    </span>
  );
}
