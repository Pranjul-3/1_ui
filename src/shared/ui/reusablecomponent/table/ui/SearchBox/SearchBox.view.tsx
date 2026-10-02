import { Search } from "lucide-react";
import { SEARCH_BOX_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { useSearchBox } from "./SearchBox.hook";
import type { SearchBoxProps } from "./SearchBox.types";
import styles from "./SearchBox.module.scss";

export function SearchBox(props: SearchBoxProps) {
  const { value, placeholder = SEARCH_BOX_TEXT.placeholder, className } = props;
  const s = useSearchBox(props);

  return (
    <div ref={s.containerRef} className={cx(styles.root, className)}>
      <Search className={styles.icon} size={18} aria-hidden />
      <input
        type="search"
        className={styles.input}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => s.handleChange(e.target.value)}
        onFocus={s.handleFocus}
        onKeyDown={(e) => e.key === "Escape" && s.close()}
      />

      {s.showSuggestions && (
        <ul className={styles.suggestions} role="listbox">
          {s.visibleSuggestions.map((suggestion) => (
            <li key={suggestion} role="option" aria-selected={false}>
              <button type="button" className={styles.suggestion} onClick={() => s.handleSelect(suggestion)}>
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
