import { Braces, MapPin } from "lucide-react";
import {
  WA_EDITOR_TEXT as T,
  WA_VALIDATION_TEXT as V,
} from "@/shared/config/constants";
import {
  Button,
  Dropdown,
  FieldFooter,
  TextField,
} from "@/shared/ui/reusablecomponent";
import {
  WA_LIMITS,
  applyFormat,
  countVariables,
  headerFormatsFor,
  insertAt,
  insertVariable,
  isMediaFormat,
  type WaHeaderFormat,
  type WaParameterFormat,
  type WaTextFormat,
} from "@/entities/wa-template";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import { BodyToolbar } from "../parts/BodyToolbar";
import { Examples } from "../parts/Examples";
import { HeaderMediaPicker } from "../parts/HeaderMediaPicker";
import styles from "../WaTemplateEditor.module.scss";

const VARIABLE_FORMATS: Array<{ value: WaParameterFormat; label: string }> = [
  { value: "POSITIONAL", label: T.variableOptions.POSITIONAL },
  { value: "NAMED", label: T.variableOptions.NAMED },
];

/** Cursor of a field's input/textarea (by data-field). */
function selectionOf(fieldKey: string) {
  const el = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    `[data-field="${fieldKey}"] textarea, [data-field="${fieldKey}"] input`,
  );
  return el && el.selectionStart !== null && el.selectionEnd !== null
    ? { el, start: el.selectionStart, end: el.selectionEnd }
    : null;
}

const restoreCursor = (fieldKey: string, cursor: number) =>
  window.requestAnimationFrame(() => {
    const el = document.querySelector<HTMLTextAreaElement>(
      `[data-field="${fieldKey}"] textarea`,
    );
    el?.focus();
    el?.setSelectionRange(cursor, cursor);
  });

/** Variable type, header, body and footer (warcs WhatsAppContent). */
export function ContentSection({
  editor: e,
}: {
  editor: WaTemplateEditorState;
}) {
  const { draft, dispatch, errors, sections } = e;
  const { header } = draft;
  const formats = headerFormatsFor(
    draft.category,
    draft.templateType,
    e.isMmLite,
  );
  // Keep a stored GIF header visible until we know whether the WABA allows it.
  const options = (
    header.format === "GIF" &&
    !formats.includes("GIF") &&
    e.isMmLiteKnown === undefined
      ? [...formats, "GIF" as const]
      : formats
  ).map((f) => ({
    value: f,
    label: T.headerFormats[f],
  }));

  const setBody = (text: string, cursor?: number) => {
    dispatch({ type: "setBody", text });
    if (cursor !== undefined) restoreCursor("body", cursor);
  };
  const bodyEdit = (
    fn: (sel: { start: number; end: number } | null) => {
      text: string;
      cursor: number;
    },
  ) => {
    const sel = selectionOf("body");
    const next = fn(sel ? { start: sel.start, end: sel.end } : null);
    setBody(next.text, next.cursor);
  };

  const headerVars = countVariables(header.text);
  const bodyVars = countVariables(draft.body);

  const changeHeaderFormat = (format: WaHeaderFormat) => {
    if (format === header.format) return;
    e.media.clear();
    dispatch({
      type: "setHeader",
      patch: { format, text: format === "TEXT" ? header.text : "" },
    });
  };

  return (
    <section className={styles.section}>
      <div>
        <h3 className={styles.sectionTitle}>{T.sections.content}</h3>
        <p className={styles.sectionSubtitle}>{T.sections.contentSubtitle}</p>
      </div>

      <Dropdown
        className={styles.full}
        label={T.variableType}
        options={VARIABLE_FORMATS}
        value={draft.parameterFormat}
        onChange={(value) =>
          value &&
          dispatch({
            type: "setParameterFormat",
            format: value as WaParameterFormat,
          })
        }
        clearable={false}
        info={T.variableTypeInfo}
        name="variable-type"
      />

      {/* Catalog header follows the format (warcs): none, a text header (multi-product) or the product (single-product). */}
      {sections.catalog && draft.catalogFormat === "single-product" && (
        <TextField
          label={T.header}
          value={T.catalog.productHeader}
          onChange={() => undefined}
          disabled
          helperText={T.catalog.productHeaderHint}
          name="catalog-product-header"
        />
      )}
      {sections.catalog && draft.catalogFormat === "multi-product" && (
        <div className={styles.stack} data-field="header">
          <div>
            <TextField
              label={T.header}
              required
              value={header.text}
              onChange={(text) => dispatch({ type: "setHeaderText", text })}
              placeholder={T.headerTextPlaceholder}
              maxLength={WA_LIMITS.headerText}
              name="header-text"
              error={errors.header}
            />
            <FieldFooter count={header.text.length} max={WA_LIMITS.headerText}>
              <Button
                variant="outline"
                size="xs"
                icon={<Braces size={12} />}
                disabled={headerVars >= WA_LIMITS.headerVariables}
                disabledReason={V.headerOneVariable}
                onClick={() =>
                  dispatch({
                    type: "setHeaderText",
                    text: insertVariable(
                      header.text,
                      draft.parameterFormat,
                      null,
                    ).text,
                  })
                }
              >
                {T.addVariable}
              </Button>
            </FieldFooter>
          </div>
          <Examples
            hint={T.headerVariablesHint}
            examples={draft.headerExamples}
            format={draft.parameterFormat}
            fieldKey="headerExamples"
            error={errors.headerExamples}
            onChange={(name, value) =>
              dispatch({ type: "setExample", scope: "header", name, value })
            }
          />
        </div>
      )}

      {sections.header && (
        <div className={styles.stack} data-field="header">
          <Dropdown
            label={T.withOptional(T.header)}
            options={options}
            value={header.format}
            onChange={(value) =>
              value && changeHeaderFormat(value as WaHeaderFormat)
            }
            clearable={false}
            name="header-format"
          />
          {header.format === "TEXT" && (
            <div>
              <TextField
                value={header.text}
                onChange={(text) => dispatch({ type: "setHeaderText", text })}
                placeholder={T.headerTextPlaceholder}
                maxLength={WA_LIMITS.headerText}
                name="header-text"
                error={errors.header}
              />
              <FieldFooter
                count={header.text.length}
                max={WA_LIMITS.headerText}
              >
                <Button
                  variant="outline"
                  size="xs"
                  icon={<Braces size={12} />}
                  disabled={headerVars >= WA_LIMITS.headerVariables}
                  disabledReason={V.headerOneVariable}
                  onClick={() =>
                    dispatch({
                      type: "setHeaderText",
                      text: insertVariable(
                        header.text,
                        draft.parameterFormat,
                        null,
                      ).text,
                    })
                  }
                >
                  {T.addVariable}
                </Button>
              </FieldFooter>
            </div>
          )}
          {isMediaFormat(header.format) && (
            <HeaderMediaPicker
              editor={e}
              format={header.format}
              media={header}
              validationError={errors.header}
            />
          )}
          {header.format === "LOCATION" && (
            <p className={styles.fieldHint}>
              <MapPin size={12} aria-hidden /> {T.locationHint}
            </p>
          )}
          {header.format === "TEXT" && (
            <Examples
              hint={T.headerVariablesHint}
              examples={draft.headerExamples}
              format={draft.parameterFormat}
              fieldKey="headerExamples"
              error={errors.headerExamples}
              onChange={(name, value) =>
                dispatch({ type: "setExample", scope: "header", name, value })
              }
            />
          )}
        </div>
      )}

      <div data-field="body">
        <TextField
          isTextbox
          rows={5}
          autoResize
          label={sections.carousel ? T.carousel.messageBody : T.body}
          required
          value={draft.body}
          onChange={(text) => setBody(text)}
          placeholder={
            sections.carousel
              ? T.carousel.messageBodyPlaceholder
              : T.bodyPlaceholder
          }
          maxLength={WA_LIMITS.body}
          name="body"
          error={errors.body}
        />
        <FieldFooter count={draft.body.length} max={WA_LIMITS.body}>
          <BodyToolbar
            onFormat={(format: WaTextFormat) =>
              bodyEdit((sel) => applyFormat(draft.body, format, sel))
            }
            onAddVariable={() =>
              bodyEdit((sel) =>
                insertVariable(draft.body, draft.parameterFormat, sel),
              )
            }
            onEmoji={(emoji) =>
              bodyEdit((sel) => insertAt(draft.body, emoji, sel))
            }
            addVariableDisabledReason={
              bodyVars >= WA_LIMITS.bodyVariables
                ? V.bodyMaxVariables
                : undefined
            }
          />
        </FieldFooter>
      </div>
      <Examples
        hint={T.bodyVariablesHint}
        examples={draft.bodyExamples}
        format={draft.parameterFormat}
        fieldKey="bodyExamples"
        error={errors.bodyExamples}
        onChange={(name, value) =>
          dispatch({ type: "setExample", scope: "body", name, value })
        }
      />

      {sections.footer && (
        <div data-field="footer">
          <TextField
            label={
              <>
                {T.footer} <span className={styles.optional}>{T.optional}</span>
              </>
            }
            value={draft.footer}
            onChange={(footer) =>
              dispatch({ type: "patch", patch: { footer } })
            }
            placeholder={T.footerPlaceholder}
            maxLength={WA_LIMITS.footer}
            name="footer"
          />
          <FieldFooter count={draft.footer.length} max={WA_LIMITS.footer} />
        </div>
      )}
    </section>
  );
}
