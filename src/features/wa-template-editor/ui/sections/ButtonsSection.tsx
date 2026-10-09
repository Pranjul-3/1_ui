import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { contactInfoConflict, type WaButton } from "@/entities/wa-template";
import {
  QUICK_REPLY_OPTIONS,
  addButtonBlocked,
  ctaOptionsFor,
  disabledButtonTypes,
} from "../../lib/buttonRules";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import { AddButtonMenu } from "../parts/AddButtonMenu";
import { ButtonCard } from "../parts/ButtonCard";
import styles from "../WaTemplateEditor.module.scss";

/** Quick reply + call-to-action buttons (warcs ButtonSection). */
export function ButtonsSection({
  editor: e,
}: {
  editor: WaTemplateEditorState;
}) {
  const { draft, dispatch, errors } = e;
  const isLto = draft.templateType === "Limited-Time Offer";
  const ctaTypes = ctaOptionsFor(draft.category, draft.templateType);
  const disabledTypes = disabledButtonTypes(draft.buttons, draft.templateType);
  const blocked = addButtonBlocked(draft.buttons);
  const conflict = contactInfoConflict(draft);

  const quickReplies = draft.buttons.filter((b) => b.type === "QUICK_REPLY");
  const ctas = draft.buttons.filter((b) => b.type !== "QUICK_REPLY");

  const card = (b: WaButton) => (
    <ButtonCard
      key={b.id}
      button={b}
      index={draft.buttons.indexOf(b)}
      ctaTypes={ctaTypes}
      disabledTypes={disabledTypes}
      errors={errors}
      locked={isLto}
      conflict={
        b.type === "SHARE_CONTACT_INFO" ? (conflict ?? undefined) : undefined
      }
      onChange={(patch) => dispatch({ type: "updateButton", id: b.id, patch })}
      onRemove={() => dispatch({ type: "removeButton", id: b.id })}
    />
  );

  const qrGroup = quickReplies.length > 0 && (
    <div className={styles.buttonGroup} key="qr">
      <h4 className={styles.groupTitle}>{T.buttonGroups.quickReply}</h4>
      {quickReplies.map(card)}
    </div>
  );
  const ctaGroup = ctas.length > 0 && (
    <div className={styles.buttonGroup} key="cta">
      {!isLto && (
        <h4 className={styles.groupTitle}>{T.buttonGroups.callToAction}</h4>
      )}
      {ctas.map(card)}
    </div>
  );

  return (
    <section className={styles.section} data-field="buttons">
      <div className={styles.sectionHead}>
        <div>
          <h3 className={styles.sectionTitle}>
            {T.sections.buttons}{" "}
            {!isLto && (
              <span className={styles.optional}>
                {T.sections.buttonsOptional}
              </span>
            )}
          </h3>
          <p className={styles.sectionSubtitle}>
            {isLto ? T.sections.buttonsLto : T.sections.buttonsSubtitle}
          </p>
        </div>
        {!isLto && (
          <AddButtonMenu
            quickReply={QUICK_REPLY_OPTIONS}
            callToAction={ctaTypes}
            disabledTypes={disabledTypes}
            blockedReason={
              blocked === "max"
                ? T.addButtonMax
                : blocked === "contactInfo"
                  ? T.addButtonContactInfo
                  : undefined
            }
            onAdd={(buttonType) => dispatch({ type: "addButton", buttonType })}
          />
        )}
      </div>
      {draft.buttonsFirst === "CTA" ? [ctaGroup, qrGroup] : [qrGroup, ctaGroup]}
      {errors.buttons && <p className={styles.fieldError}>{errors.buttons}</p>}
    </section>
  );
}
