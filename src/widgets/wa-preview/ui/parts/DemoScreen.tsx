import { ArrowLeft, Search, ShoppingCart, X } from "lucide-react";
import { WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import marketingArt from "@/shared/assets/wa-preview/marketing.svg";
import styles from "../WaPreview.module.scss";

const D = P.demo;

/**
 * Looping visual of what the button opens (setup step only, like the warcs GIFs):
 * Flows → a sign-up form slides up from the bottom; Catalog → the catalog slides in from the right.
 */
export function DemoScreen({ kind, businessName }: { kind: "Flows" | "Catalog"; businessName: string }) {
  if (kind === "Flows") {
    return (
      <div className={styles.demoSheet} aria-hidden>
        <div className={styles.demoHead}>
          <X size={14} />
          <strong>{D.flowTitle}</strong>
        </div>
        <p className={styles.demoIntro}>{D.flowIntro}</p>
        {D.flowFields.map((field) => (
          <span key={field} className={styles.demoField}>
            {field}
          </span>
        ))}
        <span className={styles.demoSubmit}>{D.flowSubmit}</span>
      </div>
    );
  }
  return (
    <div className={styles.demoPage} aria-hidden>
      <div className={styles.demoHead}>
        <ArrowLeft size={14} />
        <strong>{D.catalogTitle}</strong>
        <Search size={13} />
        <ShoppingCart size={13} />
      </div>
      <small className={styles.demoBusiness}>{businessName}</small>
      <div className={styles.demoGrid}>
        {Array.from({ length: D.catalogItems }, (_, i) => (
          <div key={i} className={styles.demoItem}>
            <img src={marketingArt} alt="" />
            <strong>{P.productName}</strong>
            <small>{P.productPrice}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
