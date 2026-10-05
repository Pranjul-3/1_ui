import { Contact, Copy, ExternalLink, FileText, List, MessageSquare, Phone, Reply, ShoppingBag, Star, Workflow } from "lucide-react";
import type { ReactNode } from "react";
import { WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { WA_LIMITS, type WaButton } from "@/entities/wa-template";
import { buttonTarget } from "../../lib/previewModel";
import styles from "../WaPreview.module.scss";

export interface PreviewButton {
  key: string;
  label: string;
  icon: ReactNode;
  href?: string;
  newTab?: boolean;
}

const FLOW_ICONS = { DOCUMENT: <FileText size={14} />, PROMOTION: <Star size={14} />, REVIEW: <MessageSquare size={14} /> };

/** Label + icon of an editor button as WhatsApp shows it. */
export function toPreviewButton(b: WaButton): PreviewButton {
  const target = buttonTarget(b);
  const base = { key: b.id, href: target?.href, newTab: target?.newTab };
  switch (b.type) {
    case "QUICK_REPLY":
      return { ...base, label: b.text, icon: <Reply size={14} /> };
    case "URL":
      return { ...base, label: b.text, icon: <ExternalLink size={14} /> };
    case "PHONE_NUMBER":
      return { ...base, label: b.text, icon: <Phone size={14} /> };
    case "FLOW":
      return { ...base, label: b.text, icon: b.flowIcon ? FLOW_ICONS[b.flowIcon] : <Workflow size={14} /> };
    case "COPY_CODE":
      return { ...base, label: P.copyOfferCode, icon: <Copy size={14} /> };
    case "SHARE_CONTACT_INFO":
      return { ...base, label: P.contactInfo, icon: <Contact size={14} /> };
    case "CATALOG":
    case "MPM":
    case "SPM":
      return { ...base, label: b.text, icon: <ShoppingBag size={14} /> };
    default:
      return { ...base, label: b.text, icon: null };
  }
}

/** Buttons under the bubble; more than 3 collapse into "See all options" (warcs). */
export function Buttons({ buttons }: { buttons: PreviewButton[] }) {
  if (!buttons.length) return null;
  const collapse = buttons.length > 3;
  const visible = collapse ? buttons.slice(0, WA_LIMITS.previewVisibleButtons) : buttons;
  return (
    <div className={styles.buttons}>
      {visible.map((b) =>
        b.href ? (
          <a key={b.key} className={cx(styles.button, styles.actionable)} href={b.href} title={b.href} {...(b.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {b.icon}
            <span className={styles.ellipsis}>{b.label}</span>
          </a>
        ) : (
          <span key={b.key} className={styles.button}>
            {b.icon}
            <span className={styles.ellipsis}>{b.label}</span>
          </span>
        ),
      )}
      {collapse && (
        <span className={styles.button}>
          <List size={14} />
          <span>{P.seeAllOptions}</span>
        </span>
      )}
    </div>
  );
}
