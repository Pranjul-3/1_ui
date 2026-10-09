import { useEffect, useId, useState } from "react";
import { LOG_TEXT, TOGGLE_TEXT } from "@/shared/config/constants";
import { logger } from "@/shared/lib/logger";
import { TOGGLE_MESSAGE_DURATION } from "./Toggle.config";
import type { ToggleChangeResult, ToggleProps } from "./Toggle.types";

const isRejection = (
  result: ToggleChangeResult,
): result is { allowed: false; reason: string } =>
  typeof result === "object" && result !== null && result.allowed === false;

export function useToggle({
  checked,
  onChange,
  disabled = false,
  loading = false,
}: ToggleProps) {
  const id = useId();
  const [isPending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // Set on every mount: dev StrictMode unmounts and remounts once, and a ref left at false
  // would keep the switch "busy" forever after the first click.
  // Auto-hide the rejection message.
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(
      () => setMessage(null),
      TOGGLE_MESSAGE_DURATION,
    );
    return () => window.clearTimeout(timer);
  }, [message]);

  const isBusy = isPending || loading;
  const isDisabled = disabled || isBusy;

  const toggle = async () => {
    if (isDisabled) return;
    setMessage(null);
    setPending(true);
    try {
      const result = await onChange(!checked);
      if (isRejection(result)) setMessage(result.reason);
    } catch (error) {
      logger.error(LOG_TEXT.ui.toggleFailed, error);
      setMessage(TOGGLE_TEXT.failed);
    } finally {
      setPending(false);
    }
  };

  return {
    id,
    messageId: `${id}-message`,
    labelId: `${id}-label`,
    isBusy,
    isDisabled,
    message,
    toggle,
  };
}
