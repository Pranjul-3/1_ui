import { useEffect, useId, useRef, useState } from "react";
import { TOGGLE_TEXT } from "@/shared/config/constants";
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
  const isMounted = useRef(true);
  // Set on every mount: dev StrictMode unmounts and remounts once, and a ref left at false
  // would keep the switch "busy" forever after the first click.
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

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
      if (isMounted.current && isRejection(result)) setMessage(result.reason);
    } catch {
      if (isMounted.current) setMessage(TOGGLE_TEXT.failed);
    } finally {
      if (isMounted.current) setPending(false);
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
