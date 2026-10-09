import type { ReactNode } from "react";
import { Braces, Images, Plus, ShoppingBag, X } from "lucide-react";
import {
  WA_EDITOR_TEXT as T,
  WA_VALIDATION_TEXT as V,
} from "@/shared/config/constants";
import {
  Button,
  Dropdown,
  EmojiButton,
  FieldFooter,
  SegmentedControl,
  TextField,
} from "@/shared/ui/reusablecomponent";
import {
  WA_LIMITS,
  insertAt,
  insertVariable,
  type WaAddableButtonType,
  type WaButtonType,
  type WaCardHeaderFormat,
  type WaCarouselCard,
  type WaCarouselKind,
} from "@/entities/wa-template";
import {
  CARD_BUTTON_TYPES,
  disabledCardButtonTypes,
} from "../../lib/buttonRules";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import { AddButtonMenu } from "../parts/AddButtonMenu";
import { ButtonCard } from "../parts/ButtonCard";
import { Examples } from "../parts/Examples";
import { HeaderMediaPicker } from "../parts/HeaderMediaPicker";
import styles from "../WaTemplateEditor.module.scss";

const KINDS: WaCarouselKind[] = ["media", "product"];
const KIND_ICONS: Record<WaCarouselKind, ReactNode> = {
  media: <Images size={14} />,
  product: <ShoppingBag size={14} />,
};
const typeLabel = (type: WaButtonType) =>
  (T.carousel.cardButtonTypes as Partial<Record<WaButtonType, string>>)[type] ??
  type;

/** Errors of one card, with the card prefix removed so ButtonCard can read its own keys. */
function cardErrors(errors: Record<string, string>, card: WaCarouselCard) {
  const prefix = `card.${card.id}.`;
  return Object.fromEntries(
    Object.entries(errors)
      .filter(([k]) => k.startsWith(prefix))
      .map(([k, v]) => [k.slice(prefix.length), v]),
  );
}

/** Carousel: media or product cards (warcs carousel-setup + media/product card setup). */
export function CarouselSection({
  editor: e,
}: {
  editor: WaTemplateEditorState;
}) {
  const { draft, dispatch } = e;
  const { kind, cards } = draft.carousel;
  const index = Math.max(
    0,
    cards.findIndex((c) => c.id === e.activeCardId),
  );
  const card = cards[index];
  const canRemove = cards.length > WA_LIMITS.carouselMinCards;
  const headerFormats: WaCardHeaderFormat[] = e.isMmLite
    ? ["IMAGE", "VIDEO", "GIF"]
    : ["IMAGE", "VIDEO"];

  return (
    <section className={styles.section} data-field="carousel">
      <div>
        <h3 className={styles.sectionTitle}>{T.carousel.title}</h3>
        <p className={styles.sectionSubtitle}>{T.carousel.subtitle}</p>
      </div>
      <div className={styles.stack}>
        <span className={styles.fieldLabel}>{T.carousel.kindLabel}</span>
        <SegmentedControl
          ariaLabel={T.carousel.kindLabel}
          options={KINDS.map((k) => ({
            value: k,
            label: T.carousel.kinds[k].title,
            icon: KIND_ICONS[k],
            tooltip: T.carousel.kinds[k].text,
          }))}
          value={kind}
          onChange={(next) => dispatch({ type: "setCarouselKind", kind: next })}
          fullWidth
        />
      </div>

      <div className={styles.cardBar}>
        <div className={styles.cardTabs} role="tablist">
          {cards.map((c, i) => {
            const hasError = Object.keys(e.errors).some((k) =>
              k.startsWith(`card.${c.id}.`),
            );
            return (
              <span
                key={c.id}
                className={styles.cardTab}
                data-selected={c.id === card?.id || undefined}
                data-error={hasError || undefined}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={c.id === card?.id}
                  className={styles.cardTabLabel}
                  onClick={() => e.setActiveCardId(c.id)}
                >
                  {T.carousel.card(i + 1)}
                </button>
                {canRemove && (
                  <button
                    type="button"
                    className={styles.cardTabRemove}
                    aria-label={T.carousel.removeCard(i + 1)}
                    onClick={() => dispatch({ type: "removeCard", id: c.id })}
                  >
                    <X size={12} />
                  </button>
                )}
              </span>
            );
          })}
        </div>
        <Button
          variant="outline"
          size="xs"
          icon={<Plus size={14} />}
          disabled={cards.length >= WA_LIMITS.carouselMaxCards}
          disabledReason={T.carousel.maxCards}
          onClick={() => dispatch({ type: "addCard" })}
        >
          {T.carousel.addCard}
        </Button>
      </div>

      {card && (
        <CardEditor
          key={card.id}
          editor={e}
          card={card}
          headerFormats={headerFormats}
        />
      )}
    </section>
  );
}

function CardEditor({
  editor: e,
  card,
  headerFormats,
}: {
  editor: WaTemplateEditorState;
  card: WaCarouselCard;
  headerFormats: WaCardHeaderFormat[];
}) {
  const { draft, dispatch } = e;
  const kind = draft.carousel.kind;
  const errors = cardErrors(e.errors, card);
  const bodyKey = `card.${card.id}.body`;
  const types = CARD_BUTTON_TYPES[kind];
  const disabledTypes = disabledCardButtonTypes(card.buttons, kind);
  const max =
    kind === "product"
      ? WA_LIMITS.productCardMaxButtons
      : WA_LIMITS.cardMaxButtons;

  const bodyEdit = (
    fn: (sel: { start: number; end: number } | null) => {
      text: string;
      cursor: number;
    },
  ) => {
    const el = document.querySelector<HTMLTextAreaElement>(
      `[data-field="${bodyKey}"] textarea`,
    );
    const sel =
      el && el.selectionStart !== null
        ? { start: el.selectionStart, end: el.selectionEnd }
        : null;
    const next = fn(sel);
    dispatch({ type: "setCardBody", id: card.id, text: next.text });
    window.requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(next.cursor, next.cursor);
    });
  };

  return (
    <div className={styles.stack}>
      {kind === "product" ? (
        <TextField
          label={T.carousel.cardHeader}
          value={T.carousel.productHeader}
          onChange={() => undefined}
          disabled
          helperText={T.carousel.productHeaderHint}
          name={`${card.id}-product-header`}
        />
      ) : (
        <>
          <div data-field={`card.${card.id}.header`} className={styles.stack}>
            <Dropdown
              label={T.carousel.cardHeader}
              required
              options={headerFormats.map((f) => ({
                value: f,
                label: T.headerFormats[f],
              }))}
              value={card.headerFormat}
              onChange={(value) => {
                if (!value || value === card.headerFormat) return;
                e.media.clear({ cardId: card.id });
                dispatch({
                  type: "updateCard",
                  id: card.id,
                  patch: { headerFormat: value as WaCardHeaderFormat },
                });
              }}
              clearable={false}
              name={`${card.id}-header-format`}
            />
            <HeaderMediaPicker
              editor={e}
              format={card.headerFormat}
              target={{ cardId: card.id }}
              media={card}
              validationError={errors.header}
            />
          </div>
          <div data-field={bodyKey}>
            <TextField
              isTextbox
              rows={3}
              autoResize
              label={T.carousel.cardBody}
              required
              value={card.body}
              onChange={(text) =>
                dispatch({ type: "setCardBody", id: card.id, text })
              }
              placeholder={T.carousel.cardBodyPlaceholder}
              maxLength={WA_LIMITS.cardBody}
              name={`${card.id}-body`}
              error={errors.body}
            />
            <FieldFooter count={card.body.length} max={WA_LIMITS.cardBody}>
              <Button
                variant="outline"
                size="xs"
                icon={<Braces size={12} />}
                onClick={() =>
                  bodyEdit((sel) =>
                    insertVariable(card.body, draft.parameterFormat, sel),
                  )
                }
              >
                {T.addVariable}
              </Button>
              <span className={styles.toolSeparator} aria-hidden />
              <EmojiButton
                onSelect={(emoji) =>
                  bodyEdit((sel) => insertAt(card.body, emoji, sel))
                }
                disabled={card.body.length >= WA_LIMITS.cardBody}
                disabledReason={V.cardBodyTooLong}
              />
            </FieldFooter>
          </div>
          <Examples
            hint={T.bodyVariablesHint}
            examples={card.bodyExamples}
            format={draft.parameterFormat}
            fieldKey={`card.${card.id}.bodyExamples`}
            error={errors.bodyExamples}
            onChange={(name, value) =>
              dispatch({ type: "setCardExample", id: card.id, name, value })
            }
          />
        </>
      )}

      <div
        className={styles.buttonGroup}
        data-field={`card.${card.id}.buttons`}
      >
        <div className={styles.sectionHead}>
          <div>
            <h4 className={styles.groupTitle}>{T.carousel.cardButtons}</h4>
            <p className={styles.sectionSubtitle}>
              {kind === "product"
                ? T.carousel.productButtonsHint
                : T.carousel.cardButtonsHint}
            </p>
          </div>
          {max > 1 && (
            <AddButtonMenu
              quickReply={
                types.filter(
                  (t) => t === "QUICK_REPLY",
                ) as WaAddableButtonType[]
              }
              callToAction={
                types.filter(
                  (t) => t !== "QUICK_REPLY" && t !== "SPM",
                ) as WaAddableButtonType[]
              }
              disabledTypes={disabledTypes as WaAddableButtonType[]}
              blockedReason={
                card.buttons.length >= max
                  ? T.carousel.cardMaxButtons
                  : undefined
              }
              onAdd={(type) => {
                const cardType = types.find((t) => t === type);
                if (cardType)
                  dispatch({
                    type: "addCardButton",
                    id: card.id,
                    buttonType: cardType,
                  });
              }}
            />
          )}
        </div>
        {card.buttons.map((b, i) => (
          <ButtonCard
            key={b.id}
            button={b}
            index={i}
            ctaTypes={types}
            // Switching this button's own type is not blocked by the card limit (warcs: product card = View or Visit website).
            disabledTypes={disabledCardButtonTypes(
              card.buttons.filter((x) => x.id !== b.id),
              kind,
            )}
            typeLabel={typeLabel}
            switchAll
            textLimit={WA_LIMITS.cardButtonText}
            errors={errors}
            removable={card.buttons.length > 1}
            onChange={(patch) =>
              dispatch({
                type: "updateCardButton",
                id: card.id,
                buttonId: b.id,
                patch,
              })
            }
            onRemove={() =>
              dispatch({
                type: "removeCardButton",
                id: card.id,
                buttonId: b.id,
              })
            }
          />
        ))}
        {errors.buttons && (
          <p className={styles.fieldError}>{errors.buttons}</p>
        )}
      </div>
    </div>
  );
}
