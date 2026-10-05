import { WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import marketingArt from "@/shared/assets/wa-preview/marketing.svg";
import styles from "../WaPreview.module.scss";

/** Catalog message: banner of the business catalog. */
export function CatalogBanner({ businessName }: { businessName: string }) {
  return (
    <div className={styles.catalog}>
      <img src={marketingArt} alt="" />
      <span className={styles.catalogText}>
        <strong>{P.catalogTitle}</strong>
        <small>{businessName}</small>
        <small>{P.catalogSubtitle}</small>
      </span>
    </div>
  );
}

/** Single-product message / product card: image, name and price. */
export function ProductTile({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? styles.productCompact : styles.product}>
      <img src={marketingArt} alt="" />
      <span className={styles.productText}>
        <strong>{P.productName}</strong>
        <small>{P.productPrice}</small>
      </span>
    </div>
  );
}
