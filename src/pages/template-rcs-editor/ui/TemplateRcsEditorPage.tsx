import { useParams } from "react-router";
import { RcsTemplateEditor } from "@/features/rcs-template-editor";

/** /template/rcs/create and /template/rcs/:id/edit */
export function TemplateRcsEditorPage() {
  const { id } = useParams<{ id: string }>();
  const templateId = id ? Number(id) : undefined;
  // `key` resets the editor when switching between templates.
  return <RcsTemplateEditor key={id ?? "create"} templateId={Number.isFinite(templateId) ? templateId : undefined} />;
}
