import { useEffect, useState } from "react";
import type { PreviewScreen } from "../lib/previewModel";
import type { RcsPreviewProps } from "./RcsPreview.types";

const CLOCK_REFRESH_MS = 30_000;

/** Local clock for the status bar and lock screen. */
function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), CLOCK_REFRESH_MS);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export function useRcsPreview({ defaultScreen = "chat" }: RcsPreviewProps) {
  const [screen, setScreen] = useState<PreviewScreen>(defaultScreen);
  const now = useClock();

  return {
    screen,
    setScreen,
    time: now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: false }),
    date: now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }),
  };
}
