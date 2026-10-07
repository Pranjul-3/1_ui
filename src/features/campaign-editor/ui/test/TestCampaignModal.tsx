import { FlaskConical, Plus, Send, Trash2 } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { campaignDraftActions as A } from "@/shared/slices";
import { Button, Modal, TextField } from "@/shared/ui/reusablecomponent";
import {
  TEST_NUMBERS_MAX,
  testValueOf,
  variableItems,
} from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import styles from "./TestCampaign.module.scss";

/**
 * Test campaign (warcs CampaignTestModal): up to 5 numbers and a value per template variable, all kept
 * in Redux. "Send test" saves the campaign with these and sends it to the numbers.
 */
export function TestCampaignModal({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const { draft, dispatch } = e;
  const numbers = draft.test.numbers;
  const items = variableItems(draft.template.slots);
  const setNumbers = (next: string[]) => dispatch(A.testNumbersChanged(next));
  const atMax = numbers.length >= TEST_NUMBERS_MAX;

  return (
    <Modal
      isOpen={e.testOpen}
      onClose={e.closeTest}
      title={T.test.title}
      subtitle={T.test.subtitle}
      icon={<FlaskConical size={18} />}
      size="md"
      hideCloseButton={e.isTesting}
      closeOnOverlayClick={!e.isTesting}
      footer={
        <>
          <Button
            variant="outline"
            onClick={e.closeTest}
            disabled={e.isTesting}
            disabledReason={T.saving}
          >
            {T.cancel}
          </Button>
          <Button
            icon={<Send size={15} />}
            onClick={() => void e.sendTest()}
            loading={e.isTesting || e.isSaving}
          >
            {T.test.send}
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        {/* Numbers */}
        <section className={styles.block}>
          <div className={styles.head}>
            <span className={styles.label}>
              {T.test.numbers}
              <span className={styles.required} aria-hidden>
                {" "}
                *
              </span>
            </span>
            <span className={styles.count}>
              {numbers.length} / {TEST_NUMBERS_MAX}
            </span>
          </div>
          <p className={styles.hint}>{T.test.numbersHint(TEST_NUMBERS_MAX)}</p>
          <div className={styles.list}>
            {numbers.map((n, i) => (
              <div key={i} className={styles.row}>
                <span className={styles.no}>{i + 1}</span>
                <TextField
                  value={n}
                  // Digits (and a leading +) only.
                  onChange={(v) =>
                    setNumbers(
                      numbers.map((x, j) =>
                        j === i ? v.replace(/(?!^\+)[^\d]/g, "") : x,
                      ),
                    )
                  }
                  placeholder={T.test.numberPlaceholder(i + 1)}
                  aria-label={T.test.numberPlaceholder(i + 1)}
                  name={`test-number-${i}`}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Trash2 size={15} />}
                  aria-label={T.test.removeNumber(i + 1)}
                  onClick={() => setNumbers(numbers.filter((_, j) => j !== i))}
                  disabled={numbers.length <= 1}
                  disabledReason={T.test.keepOne}
                  className={styles.remove}
                />
              </div>
            ))}
          </div>
          <div>
            <Button
              variant="ghost"
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => setNumbers([...numbers, ""])}
              disabled={atMax}
              disabledReason={T.test.maxNumbers(TEST_NUMBERS_MAX)}
            >
              {T.test.addNumber}
            </Button>
          </div>
        </section>

        {/* Variable values */}
        <section className={styles.block}>
          <div className={styles.head}>
            <span className={styles.label}>{T.test.values}</span>
          </div>
          {items.length ? (
            <>
              <p className={styles.hint}>{T.test.valuesHint}</p>
              <div className={styles.values}>
                {items.map((item) => (
                  <div key={item.index} className={styles.valueRow}>
                    <code className={styles.token}>{item.name}</code>
                    <TextField
                      value={testValueOf(draft, item.index)}
                      onChange={(value) =>
                        dispatch(
                          A.testValueChanged({ index: item.index, value }),
                        )
                      }
                      placeholder={T.test.valuePlaceholder(item.name)}
                      aria-label={T.test.valuePlaceholder(item.name)}
                      name={`test-value-${item.index}`}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className={styles.hint}>{T.test.noVariables}</p>
          )}
        </section>
      </div>
    </Modal>
  );
}
