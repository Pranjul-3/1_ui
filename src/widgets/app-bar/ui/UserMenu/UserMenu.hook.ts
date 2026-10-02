import { useCallback, useEffect, useRef, useState } from "react";
import { useClickOutside } from "@/shared/lib";
import type { UserMenuProps } from "./UserMenu.types";

export function useUserMenu({ user, onSettings, onLogout }: UserMenuProps) {
  const [isOpen, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useClickOutside([rootRef], close, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  const runAndClose = (action?: () => void) => () => {
    close();
    action?.();
  };

  return {
    rootRef,
    isOpen,
    toggle: () => setOpen((o) => !o),
    initial: user.name.charAt(0).toUpperCase(),
    firstName: user.name.split(" ")[0],
    handleSettings: runAndClose(onSettings),
    handleLogout: runAndClose(onLogout),
  };
}
