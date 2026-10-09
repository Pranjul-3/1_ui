import { Check } from "lucide-react";
import { Fragment } from "react";
import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import type { WaEditorStep } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

const STEPS = ["setup", "edit", "submit"] as const;

export interface StepperProps {
  step: WaEditorStep;
  /** Submit dialog open: step 3 is active and "Edit template" shows as done; cancelling goes back to step 2. */
  submitting: boolean;
  onSetup: () => void;
  onEdit: () => void;
  onSubmit: () => void;
}

/** 1 Set up template › 2 Edit template › 3 Submit for review (warcs header). */
export function Stepper({
  step,
  submitting,
  onSetup,
  onEdit,
  onSubmit,
}: StepperProps) {
  const index = step === "setup" ? 0 : submitting ? 2 : 1;
  const handlers = [onSetup, onEdit, onSubmit];
  return (
    <nav className={styles.stepper} aria-label={T.steps.setup}>
      {STEPS.map((key, i) => (
        <Fragment key={key}>
          {i > 0 && <span className={styles.stepLine} aria-hidden />}
          <button
            type="button"
            className={styles.step}
            data-active={i === index || undefined}
            data-done={i < index || undefined}
            disabled={i > index + 1 || (i === 2 && index === 0) || i === index}
            aria-current={i === index ? "step" : undefined}
            onClick={handlers[i]}
          >
            <span className={styles.stepNumber}>
              {i < index ? <Check size={12} /> : i + 1}
            </span>
            {T.steps[key]}
          </button>
        </Fragment>
      ))}
    </nav>
  );
}
