import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useFloatingPosition } from "@/shared/lib/useFloatingPosition";
import {
  PHONE_COUNTRY_MENU_HEIGHT,
  PHONE_COUNTRY_MENU_WIDTH,
} from "./PhoneInput.config";
import { browserCountry, countryList, splitNumber } from "./lib/countries";
import type { PhoneInputProps } from "./PhoneInput.types";

/** Digits and [variables] only (warcs sanitizePreserveVars). */
const sanitize = (raw: string) =>
  raw.replace(/\[[^\]]*\]|[^0-9]/g, (m) => (m.startsWith("[") ? m : ""));

export function usePhoneInput({
  value,
  onChange,
  defaultCountry,
  disabled,
}: PhoneInputProps) {
  const id = useId();
  const [iso, setIso] = useState<string | undefined>(
    () =>
      splitNumber(value, defaultCountry).country?.iso ??
      defaultCountry ??
      browserCountry(),
  );
  const { country, rest } = splitNumber(value, iso);
  const selected = country ?? countryList().find((c) => c.iso === iso);
  const national = country ? rest : value.replace(/^\+/, "");

  /* ---------- country menu ---------- */
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const anchorRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const position = useFloatingPosition(anchorRef, menuRef, {
    open,
    maxHeight: PHONE_COUNTRY_MENU_HEIGHT,
    minWidth: PHONE_COUNTRY_MENU_WIDTH,
  });

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !anchorRef.current?.contains(t))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const countries = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/^\+/, "");
    return q
      ? countryList().filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.code.startsWith(q) ||
            c.iso.toLowerCase() === q,
        )
      : countryList();
  }, [search]);

  const emit = (code: string | undefined, digits: string) =>
    onChange(digits || code ? `${code ? `+${code}` : ""}${digits}` : "");

  return {
    id,
    selected,
    national,
    open,
    toggle: () => !disabled && setOpen((o) => !o),
    anchorRef,
    menuRef,
    searchRef,
    position,
    search,
    setSearch,
    countries,
    selectCountry: (nextIso: string) => {
      const next = countryList().find((c) => c.iso === nextIso);
      setIso(nextIso);
      setOpen(false);
      setSearch("");
      emit(next?.code, national);
    },
    changeNational: (raw: string) => emit(selected?.code, sanitize(raw)),
  };
}
