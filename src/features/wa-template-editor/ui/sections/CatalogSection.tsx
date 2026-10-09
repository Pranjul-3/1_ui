import type { ReactNode } from "react";
import { LayoutGrid, Package, Store } from "lucide-react";
import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { SegmentedControl } from "@/shared/ui/reusablecomponent";
import type { WaCatalogFormat } from "@/entities/wa-template";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

const FORMAT_ICONS: Record<WaCatalogFormat, ReactNode> = {
  catalog: <Store size={14} />,
  "multi-product": <LayoutGrid size={14} />,
  "single-product": <Package size={14} />,
};

const FORMATS: WaCatalogFormat[] = [
  "catalog",
  "multi-product",
  "single-product",
];

/** Catalog / multi-product / single-product (warcs WhatsAppCatalogSetup). */
export function CatalogSection({
  editor: e,
}: {
  editor: WaTemplateEditorState;
}) {
  return (
    <section className={styles.section}>
      <div>
        <h3 className={styles.sectionTitle}>{T.catalog.title}</h3>
        <p className={styles.sectionSubtitle}>{T.catalog.subtitle}</p>
      </div>
      <SegmentedControl
        ariaLabel={T.catalog.title}
        value={e.draft.catalogFormat}
        onChange={(format) => e.dispatch({ type: "setCatalogFormat", format })}
        options={FORMATS.map((f) => ({
          value: f,
          label: T.catalog.formats[f].title,
          icon: FORMAT_ICONS[f],
          tooltip: T.catalog.formats[f].text,
        }))}
        fullWidth
      />
    </section>
  );
}
