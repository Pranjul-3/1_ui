import { ChevronDown, Search } from "lucide-react";
import { createPortal } from "react-dom";
import { PHONE_INPUT_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { usePhoneInput } from "./PhoneInput.hook";
import type { PhoneInputProps } from "./PhoneInput.types";
import styles from "./PhoneInput.module.scss";

/** One box: flag ▾ (country code picker) + "+code" + number. Emits "+<code><number>". */
export function PhoneInput(props: PhoneInputProps) {
  const {
    label,
    placeholder = T.placeholder,
    required,
    disabled,
    error,
    helperText,
    className,
  } = props;
  const p = usePhoneInput(props);
  const message = error ?? helperText;

  return (
    <div className={cx(styles.root, className)}>
      {label && (
        <label htmlFor={`${p.id}-number`} className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden>
              {" "}
              *
            </span>
          )}
        </label>
      )}
      <div
        ref={p.anchorRef}
        className={styles.box}
        data-invalid={!!error || undefined}
        data-disabled={disabled || undefined}
      >
        <button
          type="button"
          className={styles.flagButton}
          onClick={p.toggle}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={p.open}
          aria-label={T.selectCountry}
          title={p.selected?.name}
        >
          <span className={styles.flag}>{p.selected?.flag ?? T.globe}</span>
          <ChevronDown
            size={12}
            className={styles.chevron}
            data-open={p.open || undefined}
            aria-hidden
          />
        </button>
        <span className={styles.code}>
          {p.selected ? `+${p.selected.code}` : "+"}
        </span>
        <input
          id={`${p.id}-number`}
          className={styles.input}
          type="tel"
          inputMode="tel"
          value={p.national}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          aria-invalid={!!error || undefined}
          aria-describedby={message ? `${p.id}-msg` : undefined}
          onChange={(e) => p.changeNational(e.target.value)}
        />
      </div>
      {message && (
        <p id={`${p.id}-msg`} className={error ? styles.error : styles.helper}>
          {message}
        </p>
      )}

      {p.open &&
        createPortal(
          <div
            ref={p.menuRef}
            className={styles.menu}
            style={{
              left: p.position?.left ?? 0,
              top: p.position?.top,
              bottom: p.position?.bottom,
              maxHeight: p.position?.maxHeight,
              visibility: p.position ? "visible" : "hidden",
            }}
          >
            <label className={styles.search}>
              <Search size={14} aria-hidden />
              <input
                ref={p.searchRef}
                id={`${p.id}-search`}
                name={`${p.id}-search`}
                value={p.search}
                onChange={(e) => p.setSearch(e.target.value)}
                placeholder={T.searchPlaceholder}
                aria-label={T.searchPlaceholder}
              />
            </label>
            <ul
              role="listbox"
              aria-label={T.selectCountry}
              className={styles.list}
            >
              {p.countries.length === 0 && (
                <li className={styles.empty}>{T.noCountries}</li>
              )}
              {p.countries.map((c) => (
                <li
                  key={c.iso}
                  role="option"
                  aria-selected={c.iso === p.selected?.iso}
                >
                  <button
                    type="button"
                    className={styles.option}
                    data-selected={c.iso === p.selected?.iso || undefined}
                    onClick={() => p.selectCountry(c.iso)}
                  >
                    <span className={styles.flag}>{c.flag}</span>
                    <span className={styles.name}>{c.name}</span>
                    <span className={styles.optionCode}>{`+${c.code}`}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
