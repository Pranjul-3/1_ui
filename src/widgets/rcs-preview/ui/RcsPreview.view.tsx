import { House, Lock } from "lucide-react";
import { RCS_PREVIEW_TEXT as P } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { SegmentedControl, type SegmentedOption } from "@/shared/ui/reusablecomponent";
import type { PreviewScreen } from "../lib/previewModel";
import { ChatScreen } from "./parts/ChatScreen";
import { LockScreen } from "./parts/LockScreen";
import { useRcsPreview } from "./RcsPreview.hook";
import type { RcsPreviewProps } from "./RcsPreview.types";
import styles from "./RcsPhone.module.scss";

const SCREEN_OPTIONS: SegmentedOption<PreviewScreen>[] = [
  { value: "chat", label: P.homeScreen, icon: <House size={12} /> },
  { value: "lock", label: P.lockScreen, icon: <Lock size={12} /> },
];

/** Live RCS preview on a phone: the open chat (home) or the lock-screen notification. */
export function RcsPreview(props: RcsPreviewProps) {
  const { data, senderName = P.untitled, title, hideControls, className } = props;
  const p = useRcsPreview(props);

  return (
    <div className={cx(styles.preview, className)}>
      {(title || !hideControls) && (
        <div className={styles.header}>
          {title && <h3 className={styles.title}>{title}</h3>}
          {!hideControls && <SegmentedControl ariaLabel={P.screen} size="sm" options={SCREEN_OPTIONS} value={p.screen} onChange={p.setScreen} />}
        </div>
      )}

      <div className={styles.stage}>
        <div className={styles.phone}>
          <div className={styles.screen}>
            {p.screen === "lock" ? (
              <LockScreen data={data} senderName={senderName} time={p.time} date={p.date} />
            ) : (
              <ChatScreen data={data} senderName={senderName} time={p.time} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
