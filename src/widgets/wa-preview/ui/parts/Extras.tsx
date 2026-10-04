import { Gift, ShoppingBag } from "lucide-react";
import { WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import type { WaDraft } from "@/entities/wa-template";
import styles from "../WaPreview.module.scss";

/** Limited-time offer strip (offer text, countdown, code). */
export function LtoBlock({ draft }: { draft: WaDraft }) {
  const code = draft.buttons.find((b) => b.type === "COPY_CODE")?.copyCode.trim();
  return (
    <div className={styles.lto}>
      <span className={styles.ltoIcon}>
        <Gift size={18} aria-hidden />
      </span>
      <span className={styles.ltoText}>
        <strong className={styles.ellipsis}>{draft.lto.text || P.offerCodePlaceholder}</strong>
        {draft.lto.hasExpiration && <small>{P.offerEnds}</small>}
        <small>{P.offerCode(code || P.offerCodePlaceholder)}</small>
      </span>
    </div>
  );
}

/** Order summary card of "Order details" templates. */
export function OrderCard() {
  return (
    <div className={styles.order}>
      <span className={styles.orderIcon}>
        <ShoppingBag size={18} aria-hidden />
      </span>
      <span className={styles.orderText}>
        <strong>{P.orderTitle}</strong>
        <small>{P.orderItems}</small>
      </span>
      <span className={styles.orderTotal}>
        <small>{P.orderTotal}</small>
        <strong>{P.orderAmount}</strong>
      </span>
    </div>
  );
}
