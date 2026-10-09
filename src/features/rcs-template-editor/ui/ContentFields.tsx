import { Plus, X } from "lucide-react";
import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Button } from "@/shared/ui/reusablecomponent";
import { RCS_LIMITS, emptyCard } from "@/entities/rcs-template";
import type { RcsTemplateEditorState } from "../model/useRcsTemplateEditor";
import { CardFields } from "./fields/CardFields";
import { VariableTextField } from "./fields/VariableTextField";
import styles from "./RcsTemplateEditor.module.scss";

/** Type-specific content fields. */
export function ContentFields({ editor }: { editor: RcsTemplateEditorState }) {
  const { data, errors, update } = editor;

  switch (data.type) {
    case "text_message":
      return (
        <VariableTextField
          fieldKey="textMessageContent"
          label={T.messageContent}
          value={data.textMessageContent}
          onChange={(v) =>
            update((d) =>
              d.type === "text_message" ? { ...d, textMessageContent: v } : d,
            )
          }
          limit={RCS_LIMITS.textMessage}
          multiline
          required
          error={errors.textMessageContent}
        />
      );

    case "rich_card":
      return (
        <CardFields
          editor={editor}
          card={data.standAlone}
          index={0}
          mediaErrorKey="fileName"
        />
      );

    case "carousel":
      return <CarouselCards editor={editor} />;
  }
}

/** Card tabs (each removable while above the minimum) + the active card's fields. */
function CarouselCards({ editor }: { editor: RcsTemplateEditorState }) {
  const {
    data,
    update,
    errors,
    activeCard: active,
    setActiveCard: setActive,
  } = editor;
  if (data.type !== "carousel") return null;

  const cards = data.carouselList;
  const current = Math.min(active, cards.length - 1);
  const canRemove = cards.length > RCS_LIMITS.carouselMinCards;
  const canAdd = cards.length < RCS_LIMITS.carouselMaxCards;
  const cardHasError = (i: number) =>
    Object.keys(errors).some(
      (k) =>
        k === `card${i + 1}_mediaFile` ||
        k.includes(`.card${i + 1}.`) ||
        k === `cardMedia:${i}`,
    );

  const removeCard = (index: number) => {
    update((d) =>
      d.type === "carousel"
        ? { ...d, carouselList: d.carouselList.filter((_, i) => i !== index) }
        : d,
    );
    setActive((a) =>
      index < a || a >= cards.length - 1 ? Math.max(0, a - 1) : a,
    );
  };

  return (
    <>
      <div className={styles.cardBar}>
        {/* Chips stay on one row and scroll; "Add card" stays fixed in the right corner. */}
        <div className={styles.cardTabs} role="tablist">
          {cards.map((_, i) => (
            <span
              key={i}
              data-card-tab={i}
              className={styles.cardTab}
              data-selected={i === current || undefined}
              data-error={cardHasError(i) || undefined}
            >
              <button
                type="button"
                role="tab"
                aria-selected={i === current}
                className={styles.cardTabLabel}
                onClick={(e) => {
                  setActive(i);
                  e.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
              >
                {T.card(i + 1)}
              </button>
              {canRemove && (
                <button
                  type="button"
                  className={styles.cardTabRemove}
                  aria-label={T.removeCardAria(i + 1)}
                  title={T.removeCard}
                  onClick={() => removeCard(i)}
                >
                  <X size={12} />
                </button>
              )}
            </span>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className={styles.addCard}
          icon={<Plus size={14} />}
          disabled={!canAdd}
          disabledReason={T.maxCards(RCS_LIMITS.carouselMaxCards)}
          onClick={() => {
            update((d) =>
              d.type === "carousel"
                ? { ...d, carouselList: [...d.carouselList, emptyCard()] }
                : d,
            );
            setActive(cards.length);
            // Bring the new chip into view once it renders.
            window.requestAnimationFrame(() =>
              document
                .querySelector(`[data-card-tab="${cards.length}"]`)
                ?.scrollIntoView({ block: "nearest", inline: "nearest" }),
            );
          }}
        >
          {T.addCard}
        </Button>
      </div>

      <div className={styles.cardPanel} role="tabpanel">
        <CardFields
          key={current}
          editor={editor}
          card={cards[current]}
          index={current}
        />
      </div>
    </>
  );
}
