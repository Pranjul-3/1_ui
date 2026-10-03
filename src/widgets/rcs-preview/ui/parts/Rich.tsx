import { CalendarPlus, ExternalLink, FileText, Image as ImageIcon, Link2, MapPin, Music, Navigation, Phone, Play } from "lucide-react";
import type { RcsCard, RcsCardHeight, RcsSuggestion } from "@/shared/api/rcs-template";
import { RCS_PREVIEW_TEXT as P } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { cardMedia, splitVariables, type PreviewMedia } from "../../lib/previewModel";
import { suggestionTarget } from "../../lib/suggestionAction";
import styles from "../RcsPhone.module.scss";

/** Text with [variables] highlighted. */
export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {splitVariables(text).map((part, i) =>
        part.variable ? (
          <mark key={i} className={styles.variable}>
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </span>
  );
}

const SUGGESTION_ICON: Partial<Record<RcsSuggestion["suggestionType"], typeof Phone>> = {
  dialer_action: Phone,
  url_action: ExternalLink,
  url_button_with_tracking: Link2,
  view_location_latlong: MapPin,
  view_location_query: MapPin,
  share_location: Navigation,
  calendar_event: CalendarPlus,
};

function SuggestionLabel({ suggestion }: { suggestion: RcsSuggestion }) {
  const Icon = SUGGESTION_ICON[suggestion.suggestionType];
  return (
    <>
      {Icon && <Icon size={14} aria-hidden />}
      <span className={styles.ellipsis}>{suggestion.displayText || "…"}</span>
    </>
  );
}

/** A suggestion that opens its target (URL, dialer, maps, calendar) when tapped, like on a real phone. */
function SuggestionItem({ suggestion, className }: { suggestion: RcsSuggestion; className: string }) {
  const target = suggestionTarget(suggestion);
  if (!target) {
    return (
      <span className={className}>
        <SuggestionLabel suggestion={suggestion} />
      </span>
    );
  }
  return (
    <a
      className={cx(className, styles.actionable)}
      href={target.href}
      {...(target.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      title={target.href}
    >
      <SuggestionLabel suggestion={suggestion} />
    </a>
  );
}

/** Reply / action chips shown under a message. */
export function SuggestionChips({ suggestions }: { suggestions: RcsSuggestion[] }) {
  if (suggestions.length === 0) return null;
  return (
    <div className={styles.chips}>
      {suggestions.map((s, i) => (
        <SuggestionItem key={i} suggestion={s} className={styles.chip} />
      ))}
    </div>
  );
}

/** Action buttons inside a rich card. */
function CardButtons({ suggestions }: { suggestions: RcsSuggestion[] }) {
  if (suggestions.length === 0) return null;
  return (
    <div className={styles.cardButtons}>
      {suggestions.map((s, i) => (
        <SuggestionItem key={i} suggestion={s} className={styles.cardButton} />
      ))}
    </div>
  );
}

export function MediaView({ media, className }: { media: PreviewMedia | null; className?: string }) {
  if (!media || (!media.url && media.kind !== "pdf" && media.kind !== "audio")) {
    return (
      <div className={cx(styles.mediaPlaceholder, className)}>
        <ImageIcon size={28} aria-hidden />
      </div>
    );
  }
  if (media.kind === "pdf" || media.kind === "audio" || media.kind === "other") {
    const Icon = media.kind === "audio" ? Music : FileText;
    return (
      <div className={cx(styles.fileTile, className)}>
        <Icon size={22} aria-hidden />
        <span className={styles.fileText}>
          <span className={styles.ellipsis}>{media.name.split("/").pop()}</span>
          <small>{media.kind === "audio" ? P.audio : P.pdf}</small>
        </span>
      </div>
    );
  }
  if (media.kind === "video") {
    return (
      <div className={cx(styles.media, className)}>
        {media.thumbnailUrl ? <img src={media.thumbnailUrl} alt="" /> : <video src={media.url} muted playsInline preload="metadata" />}
        <span className={styles.play} aria-label={P.video}>
          <Play size={18} fill="currentColor" />
        </span>
      </div>
    );
  }
  return (
    <div className={cx(styles.media, className)}>
      <img src={media.url} alt="" />
    </div>
  );
}

const MEDIA_HEIGHT: Record<RcsCardHeight, string> = { SHORT_HEIGHT: styles.mediaShort, MEDIUM_HEIGHT: styles.mediaMedium };

export interface CardViewProps {
  card: RcsCard;
  layout: "vertical" | "horizontal";
  height?: RcsCardHeight;
  alignment?: "LEFT" | "RIGHT";
  className?: string;
}

export function CardView({ card, layout, height = "SHORT_HEIGHT", alignment = "LEFT", className }: CardViewProps) {
  const media = <MediaView media={cardMedia(card)} className={layout === "vertical" ? MEDIA_HEIGHT[height] : styles.mediaSide} />;
  return (
    <div className={cx(styles.card, layout === "horizontal" && styles.cardHorizontal, alignment === "RIGHT" && styles.cardMediaRight, className)}>
      {media}
      <div className={styles.cardBody}>
        {card.cardTitle && <RichText text={card.cardTitle} className={styles.cardTitle} />}
        {card.cardDescription && <RichText text={card.cardDescription} className={styles.cardDescription} />}
      </div>
      <CardButtons suggestions={card.suggestions} />
    </div>
  );
}
