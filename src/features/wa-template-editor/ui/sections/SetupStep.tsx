import { BellRing, Megaphone, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import {
  WA_CATEGORY_LABELS,
  WA_EDITOR_TEXT as T,
  WA_TYPE_TEXT,
} from "@/shared/config/constants";
import type { WaCategory } from "@/shared/api/wa-template";
import {
  Dropdown,
  SegmentedControl,
  Tooltip,
} from "@/shared/ui/reusablecomponent";
import {
  WA_CATEGORIES,
  WA_TYPES_BY_CATEGORY,
  WA_TYPES_COMING_SOON,
  type WaTemplateType,
} from "@/entities/wa-template";
import { WaPreview } from "@/widgets/wa-preview";
import { sampleDraft } from "../../lib/samples";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

const CATEGORY_ICONS: Record<WaCategory, ReactNode> = {
  MARKETING: <Megaphone size={14} />,
  UTILITY: <BellRing size={14} />,
  AUTHENTICATION: <ShieldCheck size={14} />,
};

type TypeText = {
  useFor: Partial<Record<WaCategory, string>>;
  customize: string;
} & Partial<Record<WaCategory, string>>;
const typeText = (type: WaTemplateType) => WA_TYPE_TEXT[type] as TypeText;

/** Step 1: WABA, category (icon + name) and type (small tiles), with a sample preview of the chosen type. */
export function SetupStep({ editor: e }: { editor: WaTemplateEditorState }) {
  const { category, type } = e.setup;

  return (
    <div className={styles.layout}>
      <div className={styles.form}>
        <section className={styles.section}>
          <div>
            <h3 className={styles.sectionTitle}>{T.setup.title}</h3>
            <p className={styles.sectionSubtitle}>{T.setup.subtitle}</p>
          </div>
          <Dropdown
            className={styles.waba}
            label={T.setup.waba}
            options={e.wabaOptions}
            value={e.wabaId}
            onChange={e.selectWaba}
            searchable
            clearable={false}
            required
            name="setup-waba"
          />
          <div className={styles.stack}>
            <span className={styles.fieldLabel}>{T.setup.category}</span>
            <SegmentedControl
              ariaLabel={T.setup.category}
              options={WA_CATEGORIES.map((c) => ({
                value: c,
                label: WA_CATEGORY_LABELS[c],
                icon: CATEGORY_ICONS[c],
              }))}
              value={category}
              onChange={e.chooseCategory}
              fullWidth
            />
          </div>
          <div className={styles.stack}>
            <span className={styles.fieldLabel}>{T.setup.type}</span>
            <div
              className={styles.typeTiles}
              role="radiogroup"
              aria-label={T.setup.type}
            >
              {WA_TYPES_BY_CATEGORY[category].map((t) => {
                const soon = WA_TYPES_COMING_SOON.includes(t);
                const text = typeText(t);
                return (
                  <div
                    key={t}
                    className={styles.typeTile}
                    data-selected={t === type || undefined}
                    data-disabled={soon || undefined}
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={t === type}
                      className={styles.typeTileButton}
                      disabled={soon}
                      onClick={() => e.chooseType(t)}
                    >
                      <strong>
                        {t}
                        {soon && <small>{T.setup.comingSoon}</small>}
                      </strong>
                      <span>
                        {soon ? T.setup.comingSoonReason : text[category]}
                      </span>
                    </button>
                    {/* Same details warcs showed under its preview, on hover. */}
                    <Tooltip
                      isInfotip
                      position="left"
                      ariaLabel={t}
                      content={
                        <span className={styles.typeTip}>
                          <strong>{T.setup.useFor}</strong>
                          <span>{text.useFor[category]}</span>
                          <strong>{T.setup.customize}</strong>
                          <span>{text.customize}</span>
                        </span>
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <aside className={styles.previewColumn} aria-label={T.setup.previewTitle}>
        <WaPreview
          title={T.setup.previewTitle}
          draft={sampleDraft(category, type)}
          businessName={e.wabaName}
          className={styles.preview}
          demo
        />
      </aside>
    </div>
  );
}
