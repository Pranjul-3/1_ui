import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  ImageCropper,
  Modal,
  type CropperDetail,
} from "@/shared/ui/reusablecomponent";
import {
  RCS_PDF_MAX_BYTES,
  formatMbRounded,
  ratioText,
} from "@/entities/rcs-template";
import type { CropRequest } from "../model/useMediaPicker";

const KB = 1024;

/** What the slot requires, shown above the image (instead of on the form). */
function detailsFor({
  slot,
  rule,
  ratio,
  maxBytes,
}: CropRequest): CropperDetail[] {
  if (slot.kind === "cardThumbnail") {
    return [
      { label: T.spec.ratio, value: ratioText(ratio) },
      { label: T.spec.maxSize, value: T.spec.kb(Math.round(maxBytes / KB)) },
    ];
  }
  return [
    { label: T.spec.ratio, value: ratioText(rule.ratio) },
    {
      label: T.spec.size,
      value: `${rule.optimal.width}×${rule.optimal.height}px`,
    },
    {
      label: T.spec.image,
      value: T.spec.upTo(formatMbRounded(rule.maxImageBytes)),
    },
    {
      label: T.spec.video,
      value: T.spec.upTo(formatMbRounded(rule.maxVideoBytes)),
    },
    {
      label: T.spec.pdf,
      value: T.spec.upTo(formatMbRounded(RCS_PDF_MAX_BYTES)),
    },
    { label: T.spec.thumbnail, value: ratioText(rule.thumbnailRatio) },
  ];
}

/** Crops / fits an image to the exact ratio the RCS layout needs, within the size limit. */
export function CropperModal({
  request,
  onCrop,
  onCancel,
}: {
  request: CropRequest | null;
  onCrop: (file: File) => void;
  onCancel: () => void;
}) {
  const title = request
    ? request.slot.kind === "cardThumbnail"
      ? T.thumbnailCropTitle(ratioText(request.ratio))
      : T.cropTitle(ratioText(request.ratio))
    : "";
  return (
    <Modal isOpen={!!request} onClose={onCancel} title={title} size="lg">
      {request && (
        <ImageCropper
          file={request.file}
          aspectRatio={request.ratio}
          details={detailsFor(request)}
          output={{
            width: request.outputWidth,
            type: "image/jpeg",
            maxSizeBytes: request.maxBytes,
          }}
          onCrop={onCrop}
          onCancel={onCancel}
        />
      )}
    </Modal>
  );
}
