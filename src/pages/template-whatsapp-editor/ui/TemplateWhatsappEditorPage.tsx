import { useParams } from "react-router";
import { WaTemplateEditor } from "@/features/wa-template-editor";

/** /template/whatsapp/create and /template/whatsapp/:id/edit */
export function TemplateWhatsappEditorPage() {
  const { id } = useParams();
  const templateId = id ? Number(id) : undefined;
  // A new key resets the editor when switching between templates.
  return <WaTemplateEditor key={id ?? "new"} templateId={Number.isFinite(templateId) ? templateId : undefined} />;
}
