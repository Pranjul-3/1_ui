import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { TextField } from "@/shared/ui/reusablecomponent";
import styles from "../WaTemplateEditor.module.scss";

export interface FixedButtonSectionProps {
  title: string;
  subtitle: string;
  buttonText: string;
}

/** One fixed, non-editable button: Order details ("Review and Pay") and Catalog ("View catalog" / "View items" / "View"). */
export function FixedButtonSection({
  title,
  subtitle,
  buttonText,
}: FixedButtonSectionProps) {
  return (
    <section className={styles.section}>
      <div>
        <h3 className={styles.sectionTitle}>{title}</h3>
        <p className={styles.sectionSubtitle}>{subtitle}</p>
      </div>
      <TextField
        label={T.buttonText}
        value={buttonText}
        onChange={() => undefined}
        disabled
        helperText={T.lockedButton}
        name="fixed-button"
      />
    </section>
  );
}

/** Order details: one fixed "Review and Pay" button (warcs WhatsAppDisableButton). */
export const OrderDetailsButtonSection = () => (
  <FixedButtonSection
    title={T.sections.orderDetails}
    subtitle={T.sections.orderDetailsSubtitle}
    buttonText={T.orderDetailsButton}
  />
);
