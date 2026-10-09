import { Search } from "lucide-react";
import { SEARCH_BOX_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { TextField } from "../../../text-field";
import { useSearchBox } from "./SearchBox.hook";
import type { SearchBoxProps } from "./SearchBox.types";
import styles from "./SearchBox.module.scss";

/** Shared TextField (search icon, clear ×) + a suggestion list. */
export function SearchBox(props: SearchBoxProps) {
  const { value, placeholder = SEARCH_BOX_TEXT.placeholder, className } = props;
  const s = useSearchBox(props);

  return (
    <div ref={s.containerRef} className={cx(styles.root, className)}>
      <TextField
        type="search"
        name="table-search"
        value={value}
        placeholder={placeholder}
        leftIcon={<Search size={16} />}
        clearable
        onChange={s.handleChange}
        onFocus={s.handleFocus}
        onEscape={s.close}
      />

      {s.showSuggestions && (
        <ul className={styles.suggestions} role="listbox">
          {s.visibleSuggestions.map((suggestion) => (
            <li key={suggestion} role="option" aria-selected={false}>
              <button
                type="button"
                className={styles.suggestion}
                onClick={() => s.handleSelect(suggestion)}
              >
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
