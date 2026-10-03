import type { RcsRichTemplateData } from "@/shared/api/rcs-template";
import { RCS_PREVIEW_TEXT as P } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import styles from "../RcsPhone.module.scss";
import { CardView, RichText, SuggestionChips } from "./Rich";

/** The incoming RCS message for any template type. */
export function MessageContent({ data }: { data: RcsRichTemplateData }) {
  switch (data.type) {
    case "text_message":
      return (
        <>
          <div className={styles.bubble}>
            <RichText text={data.textMessageContent || P.emptyMessage} className={cx(!data.textMessageContent && styles.muted)} />
          </div>
          <SuggestionChips suggestions={data.suggestions} />
        </>
      );
    case "rich_card":
      return (
        <CardView
          card={data.standAlone}
          layout={data.orientation === "HORIZONTAL" ? "horizontal" : "vertical"}
          height={data.height}
          alignment={data.alignment}
          className={styles.standaloneCard}
        />
      );

    case "carousel":
      return (
        <div className={styles.carousel}>
          {data.carouselList.map((card, i) => (
            <CardView
              key={i}
              card={card}
              layout="vertical"
              height={data.height}
              className={data.width === "SMALL_WIDTH" ? styles.carouselSmall : styles.carouselMedium}
            />
          ))}
        </div>
      );
  }
}
