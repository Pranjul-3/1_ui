import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import type { RcsCard } from "@/shared/api/rcs-template";
import {
  RCS_CARD_ACCEPT,
  RCS_LIMITS,
  RCS_THUMBNAIL_FORMATS,
  cardMediaErrorKey,
  mediaKindOfName,
} from "@/entities/rcs-template";
import type { RcsTemplateEditorState } from "../../model/useRcsTemplateEditor";
import { cardScope, slotKey, type MediaSlot } from "../../lib/templateData";
import styles from "../RcsTemplateEditor.module.scss";
import { MediaField } from "./MediaField";
import { VariableTextField } from "./VariableTextField";

export interface CardFieldsProps {
  editor: RcsTemplateEditorState;
  card: RcsCard;
  index: number;
  /** Error key of the media slot (stand-alone uses "fileName"). */
  mediaErrorKey?: string;
}

/** Media + thumbnail + title + description of one card (suggestions have their own section). */
export function CardFields({
  editor,
  card,
  index,
  mediaErrorKey = cardMediaErrorKey(index + 1),
}: CardFieldsProps) {
  const { errors, media, update } = editor;
  const mediaSlot: MediaSlot = { kind: "cardMedia", card: index };
  const thumbSlot: MediaSlot = { kind: "cardThumbnail", card: index };
  const isVideo =
    !!(card.fileName || card.mediaUrl) &&
    mediaKindOfName(card.fileName || card.mediaUrl || "") === "video";
  const scope = cardScope(index);
  const key = (field: string) => `${scope}.${field}`;
  const setField = (field: "cardTitle" | "cardDescription", value: string) =>
    update((data) =>
      data.type === "rich_card"
        ? { ...data, standAlone: { ...data.standAlone, [field]: value } }
        : data.type === "carousel"
          ? {
              ...data,
              carouselList: data.carouselList.map((c, i) =>
                i === index ? { ...c, [field]: value } : c,
              ),
            }
          : data,
    );

  return (
    <div className={styles.cardFields}>
      <MediaField
        fieldKey={mediaErrorKey}
        label={T.media}
        required
        accept={RCS_CARD_ACCEPT}
        fileName={card.fileName ?? ""}
        url={card.mediaUrl ?? ""}
        error={errors[slotKey(mediaSlot)] ?? errors[mediaErrorKey]}
        onPick={(file) => void media.pick(mediaSlot, file)}
        onRemove={() => media.clear(mediaSlot)}
        onPickUrl={(url) => void media.pickUrl(mediaSlot, url)}
        onVariableUrl={(url) => media.setVariableUrl(mediaSlot, url)}
        busy={media.busySlot === slotKey(mediaSlot)}
      />
      {isVideo && (
        <MediaField
          fieldKey={slotKey(thumbSlot)}
          label={T.thumbnail}
          accept={RCS_THUMBNAIL_FORMATS}
          fileName={card.thumbnailFileName ?? ""}
          url={card.thumbnailUrl ?? ""}
          helperText={T.thumbnailHelp}
          error={errors[slotKey(thumbSlot)]}
          busy={media.busySlot === slotKey(thumbSlot)}
          onPick={(file) => void media.pick(thumbSlot, file)}
          onRemove={() => media.clear(thumbSlot)}
        />
      )}
      <VariableTextField
        fieldKey={key("cardTitle")}
        label={T.cardTitle}
        value={card.cardTitle}
        onChange={(v) => setField("cardTitle", v)}
        limit={RCS_LIMITS.cardTitle}
      />
      <VariableTextField
        fieldKey={key("cardDescription")}
        label={T.cardDescription}
        value={card.cardDescription}
        onChange={(v) => setField("cardDescription", v)}
        limit={RCS_LIMITS.cardDescription}
        multiline
      />
    </div>
  );
}
