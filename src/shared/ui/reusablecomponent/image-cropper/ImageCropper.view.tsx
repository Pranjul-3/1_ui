import { Crop, Move, RotateCcw, Shrink, ZoomIn, ZoomOut } from "lucide-react";
import type { ReactNode } from "react";
import { BUTTON_TEXT, CROPPER_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Button } from "../button";
import { SegmentedControl } from "../segmented-control";
import { CROPPER_ZOOM_STEP } from "./ImageCropper.config";
import { useImageCropper } from "./ImageCropper.hook";
import type {
  CropMode,
  FitBackground,
  ImageCropperProps,
} from "./ImageCropper.types";
import styles from "./ImageCropper.module.scss";

const MODE_ICONS: Record<CropMode, ReactNode> = {
  crop: <Crop size={14} />,
  fit: <Shrink size={14} />,
  drag: <Move size={14} />,
};
const CORNERS = ["nw", "ne", "sw", "se"] as const;
const FIT_BACKGROUNDS: FitBackground[] = ["color", "blur"];

/** Inline cropper with three modes (crop / fit / drag). Wrap it in your own modal/drawer if needed. */
export function ImageCropper(props: ImageCropperProps) {
  const { onCancel, className, details } = props;
  const c = useImageCropper(props);
  const sel = c.selection;
  const k = c.selectionScale;

  return (
    <div className={cx(styles.root, className)}>
      {details && details.length > 0 && (
        <dl className={styles.details}>
          {details.map((d) => (
            <div key={d.label} className={styles.detail}>
              <dt>{d.label}</dt>
              <dd>{d.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {c.modes.length > 1 && (
        <div className={styles.modeBar}>
          <SegmentedControl
            ariaLabel={CROPPER_TEXT.modeLabel}
            size="sm"
            options={c.modes.map((m) => ({
              value: m,
              label: CROPPER_TEXT.modes[m],
              icon: MODE_ICONS[m],
            }))}
            value={c.mode}
            onChange={c.setMode}
          />
          <span className={styles.modeHint}>
            {CROPPER_TEXT.modeHints[c.mode]}
          </span>
        </div>
      )}

      {/* Hidden source: gives the natural size and is what gets drawn on export. */}
      {c.imageUrl && (
        <img
          ref={c.sourceRef}
          src={c.imageUrl}
          alt=""
          hidden
          onLoad={c.handleImageLoad}
          onError={c.handleImageError}
        />
      )}

      <div ref={c.stageRef} className={styles.stage}>
        {c.loadError && (
          <p className={styles.overlayMessage}>{CROPPER_TEXT.loadError}</p>
        )}

        {c.ready && c.mode === "crop" && (
          <div
            className={styles.cropArea}
            style={{ width: c.display.width, height: c.display.height }}
            tabIndex={0}
            role="group"
            aria-roledescription={CROPPER_TEXT.roleDescription}
            aria-label={CROPPER_TEXT.cropAreaLabel}
            onKeyDown={c.box.handleKeyDown}
            {...c.box.pointerHandlers}
          >
            <img
              src={c.imageUrl}
              alt=""
              draggable={false}
              className={styles.fill}
            />
            {sel && (
              <div
                className={styles.selection}
                data-handle="move"
                style={{
                  left: sel.x * k,
                  top: sel.y * k,
                  width: sel.width * k,
                  height: (sel.width * k * c.ratio.height) / c.ratio.width,
                }}
              >
                <span className={styles.grid} aria-hidden />
                {CORNERS.map((corner) => (
                  <span
                    key={corner}
                    data-handle={corner}
                    className={cx(styles.handle, styles[corner])}
                    aria-hidden
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {c.ready && c.mode === "fit" && (
          <div
            className={styles.frame}
            style={{
              width: c.frame.width,
              height: c.frame.height,
              background: c.fitBackground === "color" ? c.color : undefined,
            }}
          >
            {c.fitBackground === "blur" && (
              <>
                <img
                  src={c.imageUrl}
                  alt=""
                  className={cx(styles.fill, styles.cover, styles.blur)}
                />
                <span className={styles.darken} aria-hidden />
              </>
            )}
            <img
              src={c.imageUrl}
              alt=""
              draggable={false}
              className={cx(styles.fill, styles.contain)}
            />
          </div>
        )}

        {c.ready && c.mode === "drag" && (
          <div
            ref={c.frameRef}
            className={cx(styles.frame, styles.draggable)}
            style={{
              width: c.frame.width,
              height: c.frame.height,
              background: c.color,
            }}
            tabIndex={0}
            role="group"
            aria-roledescription={CROPPER_TEXT.roleDescription}
            aria-label={CROPPER_TEXT.frameLabel}
            onKeyDown={c.panZoom.handleKeyDown}
            {...c.panZoom.pointerHandlers}
          >
            {c.placedRect && (
              <img
                src={c.imageUrl}
                alt=""
                draggable={false}
                className={styles.placed}
                style={{
                  left: c.placedRect.x,
                  top: c.placedRect.y,
                  width: c.placedRect.width,
                  height: c.placedRect.height,
                }}
              />
            )}
            <span className={styles.grid} aria-hidden />
          </div>
        )}
      </div>

      <div className={styles.toolbar}>
        {c.mode === "drag" && (
          <>
            <Button
              variant="ghost"
              size="sm"
              icon={<ZoomOut size={16} />}
              aria-label={CROPPER_TEXT.zoomOut}
              onClick={c.panZoom.zoomOut}
              disabled={!c.ready || c.panZoom.zoom <= c.panZoom.bounds.min}
            />
            <input
              type="range"
              name="cropper-zoom"
              className={styles.slider}
              min={c.panZoom.bounds.min}
              max={c.panZoom.bounds.max}
              step={CROPPER_ZOOM_STEP / 10}
              value={c.panZoom.zoom}
              disabled={!c.ready}
              aria-label={CROPPER_TEXT.zoom}
              onChange={(e) => c.panZoom.setZoom(Number(e.target.value))}
            />
            <Button
              variant="ghost"
              size="sm"
              icon={<ZoomIn size={16} />}
              aria-label={CROPPER_TEXT.zoomIn}
              onClick={c.panZoom.zoomIn}
              disabled={!c.ready || c.panZoom.zoom >= c.panZoom.bounds.max}
            />
          </>
        )}
        {c.mode === "fit" && (
          <SegmentedControl
            ariaLabel={CROPPER_TEXT.backgroundLabel}
            size="sm"
            options={FIT_BACKGROUNDS.map((b) => ({
              value: b,
              label: CROPPER_TEXT.backgrounds[b],
            }))}
            value={c.fitBackground}
            onChange={c.setFitBackground}
          />
        )}
        {(c.mode === "drag" ||
          (c.mode === "fit" && c.fitBackground === "color")) && (
          <label className={styles.colorPicker}>
            <input
              type="color"
              name="cropper-background"
              value={c.color}
              onChange={(e) => c.setColor(e.target.value)}
              aria-label={CROPPER_TEXT.backgroundColor}
            />
            <span>{CROPPER_TEXT.backgroundColor}</span>
          </label>
        )}
        <Button
          variant="ghost"
          size="sm"
          icon={<RotateCcw size={16} />}
          onClick={c.resetMode}
          disabled={!c.ready}
        >
          {CROPPER_TEXT.reset}
        </Button>
      </div>

      <p className={styles.meta}>
        <span>{CROPPER_TEXT.ratio(c.ratio.width, c.ratio.height)}</span>
        {c.outSize && (
          <span>
            {CROPPER_TEXT.outputSize(c.outSize.width, c.outSize.height)}
          </span>
        )}
      </p>

      {c.exportError && (
        <p className={styles.error} role="alert">
          {c.exportError}
        </p>
      )}

      <div className={styles.actions}>
        {onCancel && (
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={c.isProcessing}
            disabledReason={BUTTON_TEXT.busy}
          >
            {CROPPER_TEXT.cancel}
          </Button>
        )}
        <Button
          onClick={c.crop}
          loading={c.isProcessing}
          disabled={!c.ready}
          disabledReason={CROPPER_TEXT.notReady}
        >
          {CROPPER_TEXT.apply}
        </Button>
      </div>
    </div>
  );
}
