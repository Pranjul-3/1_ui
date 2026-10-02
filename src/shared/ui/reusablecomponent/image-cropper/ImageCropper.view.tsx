import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { CROPPER_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Button } from "../button";
import { CROPPER_ZOOM_STEP } from "./ImageCropper.config";
import { useImageCropper } from "./ImageCropper.hook";
import type { ImageCropperProps } from "./ImageCropper.types";
import styles from "./ImageCropper.module.scss";

/** Inline cropper. Wrap it in your own modal/drawer if needed. */
export function ImageCropper(props: ImageCropperProps) {
  const { onCancel, className } = props;
  const c = useImageCropper(props);
  const rect = c.previewRect;

  return (
    <div className={cx(styles.root, className)}>
      <div
        ref={c.frameRef}
        className={styles.frame}
        style={{
          aspectRatio: `${c.ratio.width} / ${c.ratio.height}`,
          // Shrink the width (not the height) on short screens so the ratio is never distorted.
          width: `min(100%, calc(60vh * ${c.ratio.width} / ${c.ratio.height}))`,
        }}
        tabIndex={0}
        role="group"
        aria-roledescription={CROPPER_TEXT.roleDescription}
        aria-label={CROPPER_TEXT.frameLabel}
        onKeyDown={c.handleKeyDown}
        {...c.pointerHandlers}
      >
        <img
          ref={c.imageRef}
          src={c.imageUrl}
          alt=""
          draggable={false}
          className={styles.image}
          onLoad={c.handleImageLoad}
          onError={c.handleImageError}
          style={
            rect
              ? { left: rect.x, top: rect.y, width: rect.width, height: rect.height }
              : { visibility: "hidden" }
          }
        />
        <span className={styles.grid} aria-hidden />
        {c.loadError && <p className={styles.overlayMessage}>{CROPPER_TEXT.loadError}</p>}
      </div>

      <div className={styles.toolbar}>
        <Button variant="ghost" size="sm" icon={<ZoomOut size={16} />} aria-label={CROPPER_TEXT.zoomOut} onClick={c.zoomOut} disabled={!c.ready || c.zoom <= c.bounds.min} />
        <input
          type="range"
          className={styles.slider}
          min={c.bounds.min}
          max={c.bounds.max}
          step={CROPPER_ZOOM_STEP / 10}
          value={c.zoom}
          disabled={!c.ready}
          aria-label={CROPPER_TEXT.zoom}
          onChange={(e) => c.setZoom(Number(e.target.value))}
        />
        <Button variant="ghost" size="sm" icon={<ZoomIn size={16} />} aria-label={CROPPER_TEXT.zoomIn} onClick={c.zoomIn} disabled={!c.ready || c.zoom >= c.bounds.max} />
        <Button variant="ghost" size="sm" icon={<RotateCcw size={16} />} onClick={c.reset} disabled={!c.canReset}>
          {CROPPER_TEXT.reset}
        </Button>
      </div>

      <p className={styles.meta}>
        <span>{CROPPER_TEXT.hint}</span>
        <span>
          {CROPPER_TEXT.ratio(c.ratio.width, c.ratio.height)}
          {c.outSize && ` · ${CROPPER_TEXT.outputSize(c.outSize.width, c.outSize.height)}`}
        </span>
      </p>

      {c.exportError && (
        <p className={styles.error} role="alert">
          {c.exportError}
        </p>
      )}

      <div className={styles.actions}>
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={c.isProcessing}>
            {CROPPER_TEXT.cancel}
          </Button>
        )}
        <Button onClick={c.crop} loading={c.isProcessing} disabled={!c.ready}>
          {CROPPER_TEXT.apply}
        </Button>
      </div>
    </div>
  );
}
