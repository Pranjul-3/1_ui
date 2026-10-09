import { AlertCircle, ArrowLeft } from "lucide-react";
import { BUTTON_TEXT, WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  Button,
  ConfirmationModal,
  TitleBar,
} from "@/shared/ui/reusablecomponent";
import { WaPreview } from "@/widgets/wa-preview";
import { useWaTemplateEditor } from "../model/useWaTemplateEditor";
import { Stepper } from "./parts/Stepper";
import { TemplateCard } from "./parts/TemplateCard";
import { AuthContentSection } from "./sections/AuthContentSection";
import { ButtonsSection } from "./sections/ButtonsSection";
import { CarouselSection } from "./sections/CarouselSection";
import { CatalogSection } from "./sections/CatalogSection";
import { CodeDeliverySection } from "./sections/CodeDeliverySection";
import { ContentSection } from "./sections/ContentSection";
import { LtoSection } from "./sections/LtoSection";
import { NameLanguageSection } from "./sections/NameLanguageSection";
import {
  FixedButtonSection,
  OrderDetailsButtonSection,
} from "./sections/OrderDetailsButtonSection";
import { OtpButtonsSection } from "./sections/OtpButtonsSection";
import { SetupStep } from "./sections/SetupStep";
import { TtlSection } from "./sections/TtlSection";
import styles from "./WaTemplateEditor.module.scss";

export interface WaTemplateEditorProps {
  /** Edit an existing template; omit to create. */
  templateId?: number;
}

/** Create (set up → edit → submit) or edit a WhatsApp template, with a live WhatsApp preview. */
export function WaTemplateEditor({ templateId }: WaTemplateEditorProps) {
  const e = useWaTemplateEditor(templateId);
  const s = e.sections;

  if (e.loadError) {
    return (
      <p className={styles.errorBanner} role="alert">
        <AlertCircle size={16} aria-hidden /> {e.loadError}
      </p>
    );
  }

  return (
    <div className={styles.root}>
      <TitleBar
        title={e.isEdit ? T.editTitle : T.createTitle}
        leading={
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={16} />}
            aria-label={T.back}
            onClick={e.cancel}
          />
        }
      />

      {!e.isEdit && (
        <Stepper
          step={e.step}
          submitting={e.confirmOpen || e.isSubmitting}
          onSetup={e.backToSetup}
          onEdit={e.goToEdit}
          onSubmit={e.requestSubmit}
        />
      )}

      {e.isLoading ? (
        <p className={styles.fieldHint}>{T.loading}</p>
      ) : e.step === "setup" ? (
        <SetupStep editor={e} />
      ) : (
        <div className={styles.layout}>
          <div className={styles.form}>
            <TemplateCard editor={e} />
            <NameLanguageSection editor={e} />
            {s.lto && <LtoSection editor={e} />}
            {s.auth && (
              <>
                <CodeDeliverySection editor={e} />
                <AuthContentSection editor={e} />
                <OtpButtonsSection editor={e} />
              </>
            )}
            {s.catalog && <CatalogSection editor={e} />}
            {s.content && <ContentSection editor={e} />}
            {s.carousel && <CarouselSection editor={e} />}
            {s.buttons && <ButtonsSection editor={e} />}
            {s.fixedOrderButton && <OrderDetailsButtonSection />}
            {s.catalog && (
              <FixedButtonSection
                title={T.catalog.buttonTitle}
                subtitle={T.catalog.buttonHint}
                buttonText={e.draft.buttons[0]?.text ?? ""}
              />
            )}
            {s.ttl && <TtlSection editor={e} />}
          </div>
          <aside
            className={styles.previewColumn}
            aria-label={T.sections.template}
          >
            <WaPreview
              title={T.setup.previewTitle}
              draft={e.draft}
              businessName={e.wabaName}
              className={styles.preview}
            />
          </aside>
        </div>
      )}

      <footer className={styles.actions}>
        <Button
          variant="outline"
          onClick={e.cancel}
          disabled={e.isSubmitting}
          disabledReason={BUTTON_TEXT.busy}
        >
          {T.cancel}
        </Button>
        <span className={styles.spacer} />
        {e.step === "setup" ? (
          <Button
            onClick={e.goToEdit}
            disabled={!e.wabaId}
            disabledReason={T.needsWaba}
          >
            {T.next}
          </Button>
        ) : (
          <>
            {!e.isEdit && (
              <Button
                variant="outline"
                onClick={e.backToSetup}
                disabled={e.isSubmitting}
                disabledReason={BUTTON_TEXT.busy}
              >
                {T.previous}
              </Button>
            )}
            <Button
              onClick={e.requestSubmit}
              loading={e.isSubmitting}
              disabled={e.isLoading}
              disabledReason={BUTTON_TEXT.loading}
            >
              {e.isEdit ? T.update : T.submit}
            </Button>
          </>
        )}
      </footer>

      <ConfirmationModal
        isOpen={e.confirmOpen}
        onClose={e.closeConfirm}
        onConfirm={e.submit}
        title={e.isEdit ? T.confirmUpdateTitle : T.confirmSubmitTitle}
        message={
          e.isEdit
            ? T.confirmUpdateMessage
            : T.confirmSubmitMessage(e.languageLabel)
        }
        confirmLabel={e.isEdit ? T.update : T.submit}
      />
      <ConfirmationModal
        variant="discard"
        isOpen={e.discardOpen}
        onClose={e.closeDiscard}
        onConfirm={e.confirmDiscard}
        title={T.discardTitle}
      />
    </div>
  );
}
