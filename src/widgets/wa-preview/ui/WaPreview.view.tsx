import { ArrowLeft, House, Lock, BadgeCheck, BatteryFull, MoreVertical, Phone, Signal, Video, Wifi } from "lucide-react";
import { WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { SegmentedControl, type SegmentedOption } from "@/shared/ui/reusablecomponent";
import { Buttons } from "./parts/Buttons";
import { CarouselCards } from "./parts/CarouselCards";
import { CatalogBanner, ProductTile } from "./parts/CatalogParts";
import { DemoScreen } from "./parts/DemoScreen";
import { LtoBlock, OrderCard } from "./parts/Extras";
import { HeaderMedia } from "./parts/HeaderMedia";
import { RichText } from "./parts/RichText";
import { WaLockScreen } from "./parts/WaLockScreen";
import { useWaPreview } from "./WaPreview.hook";
import type { WaPreviewProps, WaPreviewScreen } from "./WaPreview.types";
import styles from "./WaPreview.module.scss";

const SCREEN_OPTIONS: SegmentedOption<WaPreviewScreen>[] = [
  { value: "chat", label: P.homeScreen, icon: <House size={12} /> },
  { value: "lock", label: P.lockScreen, icon: <Lock size={12} /> },
];

/** WhatsApp preview of a template draft (updates live): the open chat (home) or the lock-screen notification. */
export function WaPreview(props: WaPreviewProps) {
  const { draft, title, className } = props;
  const businessName = props.businessName || P.businessName;
  const p = useWaPreview(props);
  const demo = props.demo && (draft.templateType === "Flows" || draft.templateType === "Catalog") ? draft.templateType : null;

  return (
    <div className={cx(styles.preview, className)}>
      {(title || !props.hideControls) && (
        <div className={styles.header}>
          {title && <h3 className={styles.title}>{title}</h3>}
          {!props.hideControls && <SegmentedControl ariaLabel={P.screen} size="sm" options={SCREEN_OPTIONS} value={p.screen} onChange={p.setScreen} />}
        </div>
      )}
      <div className={styles.stage}>
        <div className={styles.phone}>
          <div className={styles.screen}>
            {p.screen === "lock" ? (
              <WaLockScreen draft={draft} body={p.body} businessName={businessName} time={p.time} date={p.date} />
            ) : (
            <>
            <div className={styles.statusBar} aria-hidden>
              <span>{p.time}</span>
              <span className={styles.camera} />
              <span className={styles.statusIcons}>
                <Signal size={11} />
                <Wifi size={11} />
                <BatteryFull size={14} />
              </span>
            </div>
            <header className={styles.chatHeader}>
              <ArrowLeft size={16} aria-hidden />
              <span className={styles.avatar}>{businessName.charAt(0).toUpperCase()}</span>
              <span className={styles.chatName}>
                <span className={styles.ellipsis}>{businessName}</span>
                <BadgeCheck size={13} className={styles.verified} aria-label={P.verified} />
              </span>
              <Video size={15} aria-hidden />
              <Phone size={14} aria-hidden />
              <MoreVertical size={15} aria-hidden />
            </header>

            <div className={styles.chat}>
              <span className={styles.dateChip}>{P.today}</span>
              <div className={styles.message}>
                <div className={styles.bubble}>
                  {p.catalogFormat === "catalog" && <CatalogBanner businessName={businessName} />}
                  {p.catalogFormat === "single-product" && <ProductTile />}
                  {p.showHeader && <HeaderMedia draft={draft} />}
                  {p.isLto && <LtoBlock draft={draft} />}
                  <p className={styles.body}>
                    {p.body ? <RichText text={p.body} examples={draft.bodyExamples} /> : <span className={styles.muted}>{P.emptyBody}</span>}
                  </p>
                  {p.isOrderDetails && <OrderCard />}
                  {p.footer && <p className={styles.footer}>{p.footer}</p>}
                  <span className={styles.time}>{p.time}</span>
                </div>
                <div className={demo ? styles.tapTarget : undefined}>
                  <Buttons buttons={p.buttons} />
                </div>
              </div>
              {p.isCarousel && <CarouselCards draft={draft} />}
            </div>
            {demo && <DemoScreen kind={demo} businessName={businessName} />}
            </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
