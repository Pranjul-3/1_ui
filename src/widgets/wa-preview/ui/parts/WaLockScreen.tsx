import { BatteryFull, Lock, MessageCircle, Signal, Wifi } from "lucide-react";
import { WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import type { WaDraft } from "@/entities/wa-template";
import { RichText } from "./RichText";
import styles from "../WaPreview.module.scss";

interface WaLockScreenProps {
  draft: WaDraft;
  /** Resolved body (the auth text for OTP templates). */
  body: string;
  businessName: string;
  time: string;
  date: string;
}

/** Locked phone with the WhatsApp notification (same idea as the RCS lock screen). */
export function WaLockScreen({ draft, body, businessName, time, date }: WaLockScreenProps) {
  const image = draft.header.format === "IMAGE" ? draft.header.previewUrl : "";
  return (
    <div className={styles.lockScreen}>
      <div className={styles.lockStatus} aria-hidden>
        <span />
        <span className={styles.statusIcons}>
          <Signal size={11} />
          <Wifi size={11} />
          <BatteryFull size={14} />
        </span>
      </div>
      <div className={styles.lockClock}>
        <span className={styles.lockTime}>{time}</span>
        <span className={styles.lockDate}>{date}</span>
      </div>

      <div className={styles.notification}>
        <div className={styles.notificationHeader}>
          <span className={styles.appIcon}>
            <MessageCircle size={10} aria-hidden />
          </span>
          <span className={styles.appName}>{P.appName}</span>
          <span className={styles.notificationTime}>{P.now}</span>
        </div>
        <div className={styles.notificationBody}>
          <div className={styles.notificationText}>
            <strong className={styles.ellipsis}>{businessName}</strong>
            {body ? <RichText text={body} examples={draft.bodyExamples} className={styles.clamp2} /> : <span className={styles.muted}>{P.emptyBody}</span>}
          </div>
          {image && <img className={styles.notificationImage} src={image} alt="" />}
        </div>
      </div>

      <div className={styles.lockFooter} aria-hidden>
        <Lock size={14} />
        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}
