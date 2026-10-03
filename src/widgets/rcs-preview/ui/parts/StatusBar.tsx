import { BatteryFull, Signal, Wifi } from "lucide-react";
import styles from "../RcsPhone.module.scss";

export function StatusBar({ time, light = false }: { time: string; light?: boolean }) {
  return (
    <div className={styles.statusBar} data-light={light || undefined} aria-hidden>
      <span className={styles.statusTime}>{time}</span>
      <span className={styles.camera} />
      <span className={styles.statusIcons}>
        <Signal size={11} />
        <Wifi size={11} />
        <BatteryFull size={14} />
      </span>
    </div>
  );
}
