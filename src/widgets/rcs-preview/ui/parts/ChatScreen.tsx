import { ArrowLeft, BadgeCheck, Mic, MoreVertical, Phone, Plus, Smile } from "lucide-react";
import type { RcsRichTemplateData } from "@/shared/api/rcs-template";
import { RCS_PREVIEW_TEXT as P } from "@/shared/config/constants";
import { initialOf } from "../../lib/previewModel";
import styles from "../RcsPhone.module.scss";
import { MessageContent } from "./MessageContent";
import { StatusBar } from "./StatusBar";

interface ChatScreenProps {
  data: RcsRichTemplateData;
  senderName: string;
  time: string;
}

/** Open conversation with the business. */
export function ChatScreen({ data, senderName, time }: ChatScreenProps) {
  return (
    <div className={styles.chatScreen}>
      <StatusBar time={time} />

      <header className={styles.chatHeader}>
        <ArrowLeft size={16} aria-hidden />
        <span className={styles.avatar}>{initialOf(senderName)}</span>
        <span className={styles.chatName}>
          <span className={styles.ellipsis}>{senderName}</span>
          <BadgeCheck size={12} className={styles.verified} aria-label={P.businessVerified} />
        </span>
        <Phone size={14} aria-hidden />
        <MoreVertical size={14} aria-hidden />
      </header>

      <div className={styles.thread}>
        <span className={styles.threadDate}>
          {P.today} · {time}
        </span>
        <div className={styles.incoming}>
          <MessageContent data={data} />
        </div>
      </div>

      <footer className={styles.composer} aria-hidden>
        <Plus size={16} className={styles.composerIcon} />
        <span className={styles.composerField}>
          {P.rcsMessage}
          <Smile size={14} />
        </span>
        <Mic size={14} className={styles.composerIcon} />
      </footer>
    </div>
  );
}
