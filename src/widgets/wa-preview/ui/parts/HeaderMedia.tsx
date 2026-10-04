import { FileText, MapPin, Play } from "lucide-react";
import { WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import type { WaDraft } from "@/entities/wa-template";
import authenticationArt from "@/shared/assets/wa-preview/authentication.svg";
import documentArt from "@/shared/assets/wa-preview/document.svg";
import marketingArt from "@/shared/assets/wa-preview/marketing.svg";
import utilityArt from "@/shared/assets/wa-preview/utility.svg";
import styles from "../WaPreview.module.scss";
import { RichText } from "./RichText";

const SAMPLE_ART = { MARKETING: marketingArt, UTILITY: utilityArt, AUTHENTICATION: authenticationArt } as const;

/** Header of the bubble: text, media (the upload, or our sample art), document or location. */
export function HeaderMedia({ draft }: { draft: WaDraft }) {
  const { header } = draft;
  const sample = SAMPLE_ART[draft.category];
  switch (header.format) {
    case "TEXT":
      return header.text ? <RichText text={header.text} examples={draft.headerExamples} className={styles.headerText} /> : null;
    case "IMAGE":
      return (
        <div className={styles.media}>
          <img src={header.previewUrl || sample} alt="" />
        </div>
      );
    case "VIDEO":
    case "GIF":
      return (
        <div className={styles.media}>
          {header.previewUrl ? <video src={header.previewUrl} muted playsInline loop={header.format === "GIF"} autoPlay={header.format === "GIF"} /> : <img src={sample} alt="" />}
          {header.format === "VIDEO" && (
            <span className={styles.play} aria-hidden>
              <Play size={18} fill="currentColor" />
            </span>
          )}
        </div>
      );
    case "DOCUMENT":
      return (
        <div className={styles.document}>
          <img src={documentArt} alt="" />
          <span className={styles.documentName}>
            <FileText size={14} aria-hidden />
            <span className={styles.ellipsis}>{header.fileName || P.document}</span>
          </span>
        </div>
      );
    case "LOCATION":
      return (
        <div className={styles.location}>
          <MapPin size={26} aria-hidden />
          <span>{P.location}</span>
        </div>
      );
    default:
      return null;
  }
}
