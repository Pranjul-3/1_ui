import { Play } from "lucide-react";
import { WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import type { WaDraft } from "@/entities/wa-template";
import marketingArt from "@/shared/assets/wa-preview/marketing.svg";
import { Buttons, toPreviewButton } from "./Buttons";
import { ProductTile } from "./CatalogParts";
import { RichText } from "./RichText";
import styles from "../WaPreview.module.scss";

/** Horizontally scrolling cards under the message (media cards or product cards). */
export function CarouselCards({ draft }: { draft: WaDraft }) {
  const { kind, cards } = draft.carousel;
  return (
    <div className={styles.carousel}>
      {cards.map((card) => (
        <div key={card.id} className={styles.carouselCard}>
          {kind === "product" ? (
            <ProductTile compact />
          ) : (
            <>
              <div className={styles.cardMedia}>
                {card.previewUrl && card.headerFormat !== "IMAGE" ? (
                  <video src={card.previewUrl} muted playsInline loop={card.headerFormat === "GIF"} autoPlay={card.headerFormat === "GIF"} />
                ) : (
                  <img src={card.previewUrl || marketingArt} alt="" />
                )}
                {card.headerFormat === "VIDEO" && (
                  <span className={styles.play} aria-hidden>
                    <Play size={16} fill="currentColor" />
                  </span>
                )}
              </div>
              <p className={styles.cardBody}>
                {card.body ? <RichText text={card.body} examples={card.bodyExamples} /> : <span className={styles.muted}>{P.emptyBody}</span>}
              </p>
            </>
          )}
          <Buttons buttons={card.buttons.map(toPreviewButton)} />
        </div>
      ))}
    </div>
  );
}
