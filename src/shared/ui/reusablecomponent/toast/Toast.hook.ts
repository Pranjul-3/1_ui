import { useEffect } from "react";
import type { ToastProps } from "./Toast.types";

/** Auto-dismiss after the toast's duration. */
export function useToastTimer({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    const id = window.setTimeout(() => onDismiss(toast.id), toast.durationMs);
    return () => window.clearTimeout(id);
  }, [toast.id, toast.durationMs, onDismiss]);
}
