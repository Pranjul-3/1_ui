import { Lock, MessageSquareText } from "lucide-react";
import type { RcsRichTemplateData } from "@/shared/api/rcs-template";
import { RCS_PREVIEW_TEXT as P } from "@/shared/config/constants";
import { notificationSummary } from "../../lib/previewModel";
import styles from "../RcsPhone.module.scss";
import { RichText } from "./Rich";
import { StatusBar } from "./StatusBar";

interface LockScreenProps {
  data: RcsRichTemplateData;
  senderName: string;
  time: string;
  date: string;
}

/** Locked phone with the RCS notification. */
export function LockScreen({ data, senderName, time, date }: LockScreenProps) {
  const summary = notificationSummary(data);

  return (
    <div className={styles.lockScreen}>
      <StatusBar time="" light />
      <div className={styles.lockClock}>
        <span className={styles.lockTime}>{time}</span>
        <span className={styles.lockDate}>{date}</span>
      </div>

      <div className={styles.notification}>
        <div className={styles.notificationHeader}>
          <span className={styles.appIcon}>
            <MessageSquareText size={10} aria-hidden />
          </span>
          <span className={styles.appName}>{P.messagesApp}</span>
          <span className={styles.notificationTime}>{P.now}</span>
        </div>
        <div className={styles.notificationBody}>
          <div className={styles.notificationText}>
            <strong className={styles.ellipsis}>{senderName}</strong>
            <RichText text={summary.body} className={styles.clamp2} />
          </div>
          {summary.imageUrl && <img className={styles.notificationImage} src={summary.imageUrl} alt="" />}
        </div>
      </div>

      <div className={styles.lockFooter} aria-hidden>
        <Lock size={14} />
        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}
