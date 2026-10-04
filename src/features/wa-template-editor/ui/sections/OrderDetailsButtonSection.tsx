import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { TextField } from "@/shared/ui/reusablecomponent";
import styles from "../WaTemplateEditor.module.scss";

/** Order details: one fixed "Review and Pay" button (warcs WhatsAppDisableButton). */
export function OrderDetailsButtonSection() {
  return (
    <section className={styles.section}>
      <div>
        <h3 className={styles.sectionTitle}>{T.sections.orderDetails}</h3>
        <p className={styles.sectionSubtitle}>{T.sections.orderDetailsSubtitle}</p>
      </div>
      <TextField label={T.buttonText} value={T.orderDetailsButton} onChange={() => undefined} disabled helperText={T.lockedButton} name="order-details-button" />
    </section>
  );
}
