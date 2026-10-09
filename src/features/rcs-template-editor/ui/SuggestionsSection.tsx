import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { cx } from "@/shared/lib";
import { Button } from "@/shared/ui/reusablecomponent";
import { RCS_LIMITS } from "@/entities/rcs-template";
import { SUGGESTION_CARDS_VISIBLE } from "../config/editor.config";
import type { RcsTemplateEditorState } from "../model/useRcsTemplateEditor";
import { cardScope, type SuggestionScope } from "../lib/templateData";
import { SuggestionsEditor } from "./fields/SuggestionsEditor";
import styles from "./RcsTemplateEditor.module.scss";

/** Full-width suggestions of the message, the stand-alone card, or the selected carousel card. */
export function SuggestionsSection({
  editor,
}: {
  editor: RcsTemplateEditorState;
}) {
  const { data, errors } = editor;
  const cardCount = data.type === "carousel" ? data.carouselList.length : 0;
  const activeCard = Math.min(editor.activeCard, Math.max(0, cardCount - 1));
  const [expanded, setExpanded] = useState(false);
  // Collapsed: a row about SUGGESTION_CARDS_VISIBLE cards wide that scrolls to the rest; expanded: every card visible.
  const collapsible = cardCount > SUGGESTION_CARDS_VISIBLE;
  const scope: SuggestionScope =
    data.type === "text_message"
      ? "message"
      : data.type === "rich_card"
        ? cardScope(0)
        : cardScope(activeCard);

  return (
    <section className={styles.section}>
      <div className={styles.suggestionsHeader}>
        <div>
          <h3 className={styles.sectionTitle}>{T.sections.suggestions}</h3>
          <p className={styles.sectionSubtitle}>
            {T.suggestionsSubtitle(RCS_LIMITS.maxSuggestions)}
          </p>
        </div>

        {cardCount > 0 && (
          // Right-aligned strip next to the heading (max half the width): collapsed it hugs the right edge, expanded it grows leftwards.
          <div className={cx(styles.cardBar, styles.suggestionCardBar)}>
            <div
              className={cx(
                styles.cardTabs,
                collapsible && !expanded && styles.cardTabsCollapsed,
                expanded && styles.cardTabsExpanded,
              )}
              style={
                { "--visible-cards": SUGGESTION_CARDS_VISIBLE } as CSSProperties
              }
              role="tablist"
              aria-label={T.suggestionsForCard}
            >
              {Array.from({ length: cardCount }, (_, i) => (
                <span
                  key={i}
                  className={styles.cardTab}
                  data-selected={i === activeCard || undefined}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={i === activeCard}
                    className={styles.cardTabLabel}
                    onClick={(e) => {
                      editor.setActiveCard(i);
                      e.currentTarget.scrollIntoView({
                        block: "nearest",
                        inline: "nearest",
                      });
                    }}
                  >
                    {T.card(i + 1)}
                  </button>
                </span>
              ))}
            </div>
            {collapsible && (
              <Button
                variant="outline"
                size="sm"
                className={styles.addCard}
                icon={
                  expanded ? (
                    <ChevronLeft size={14} />
                  ) : (
                    <ChevronRight size={14} />
                  )
                }
                aria-label={expanded ? T.collapseCards : T.expandCards}
                aria-expanded={expanded}
                onClick={() => setExpanded((e) => !e)}
              />
            )}
          </div>
        )}
      </div>

      <SuggestionsEditor
        key={scope}
        scope={scope}
        suggestions={editor.suggestions(scope)}
        errors={errors}
        onChange={(list) => editor.setSuggestions(scope, list)}
      />
    </section>
  );
}
