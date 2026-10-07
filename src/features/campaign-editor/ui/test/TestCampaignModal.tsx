import type { ReactNode } from "react";
import { Braces, FlaskConical, Phone, Plus, Send } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { campaignDraftActions as A, useToast } from "@/shared/slices";
import {
  Button,
  Chip,
  Modal,
  TextField,
  Tooltip,
} from "@/shared/ui/reusablecomponent";
import {
  TEST_NUMBERS_MAX,
  testNumberIssue,
  testValueOf,
  variableItems,
} from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import styles from "./TestCampaign.module.scss";

/** A titled card in the dialog: icon + label + ⓘ on the left, an optional count on the right. */
function Card({
  icon,
  title,
  info,
  aside,
  children,
}: {
  icon: ReactNode;
  title: string;
  info: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>{icon}</span>
        <span className={styles.cardTitle}>{title}</span>
        <Tooltip isInfotip ariaLabel={title} content={info} />
        {aside && <span className={styles.cardAside}>{aside}</span>}
      </div>
      {children}
    </section>
  );
}

/**
 * Test campaign (warcs CampaignTestModal): numbers as chips (type, then Add / Enter) and a value per
 * template variable. Everything lives in Redux and is cleared when the dialog closes.
 */
export function TestCampaignModal({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const { draft, dispatch } = e;
  const toast = useToast();
  const { input, numbers } = draft.test;
  const items = variableItems(draft.template.slots);
  const atMax = numbers.length >= TEST_NUMBERS_MAX;

  // Add the typed number as a chip, or say why not (toast).
  const add = () => {
    const issue = testNumberIssue(draft);
    if (issue === null) {
      dispatch(A.testNumberAdded());
      return;
    }
    toast.error(
      issue === "max"
        ? T.test.addIssues.max(TEST_NUMBERS_MAX)
        : T.test.addIssues[issue],
    );
  };

  return (
    <Modal
      isOpen={e.testOpen}
      onClose={e.closeTest}
      title={
        <span className={styles.title}>
          {T.test.title}
          <Tooltip
            isInfotip
            ariaLabel={T.test.title}
            content={T.test.titleInfo}
          />
        </span>
      }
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
        <Card
          icon={<Phone size={14} />}
          title={T.test.numbers}
          info={T.test.numbersInfo(TEST_NUMBERS_MAX)}
          aside={T.test.count(numbers.length, TEST_NUMBERS_MAX)}
        >
          <TextField
            value={input}
            // Digits (and a leading +) only.
            onChange={(v) =>
              dispatch(A.testInputChanged(v.replace(/(?!^\+)[^\d]/g, "")))
            }
            onEnter={add}
            placeholder={T.test.numberPlaceholder}
            aria-label={T.test.addLabel}
            name="test-number"
            disabled={atMax}
            action={{
              label: T.test.add,
              icon: <Plus size={14} />,
              ariaLabel: T.test.addLabel,
              onClick: add,
              showResult: false,
              disabled: atMax || !input.trim(),
              disabledReason: atMax
                ? T.test.addIssues.max(TEST_NUMBERS_MAX)
                : T.test.addIssues.empty,
            }}
          />
          <div className={styles.chips}>
            {numbers.length ? (
              numbers.map((n) => (
                <Chip
                  key={n}
                  size="sm"
                  tone="neutral"
                  icon={<Phone size={11} />}
                  label={n}
                  onRemove={() => dispatch(A.testNumberRemoved(n))}
                />
              ))
            ) : (
              <span className={styles.empty}>{T.test.noNumbers}</span>
            )}
          </div>
        </Card>

        <Card
          icon={<Braces size={14} />}
          title={T.test.values}
          info={T.test.valuesInfo}
        >
          {items.length ? (
            <div className={styles.values}>
              {items.map((item) => (
                <div key={item.index} className={styles.valueRow}>
                  <code className={styles.token}>{item.name}</code>
                  <TextField
                    value={testValueOf(draft, item.index)}
                    onChange={(value) =>
                      dispatch(A.testValueChanged({ index: item.index, value }))
                    }
                    placeholder={T.test.valuePlaceholder(item.name)}
                    aria-label={T.test.valuePlaceholder(item.name)}
                    name={`test-value-${item.index}`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <span className={styles.empty}>{T.test.noVariables}</span>
          )}
        </Card>
      </div>
    </Modal>
  );
}
