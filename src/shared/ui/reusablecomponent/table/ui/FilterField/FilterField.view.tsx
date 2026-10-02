import { ChevronDown, X } from "lucide-react";
import { TABLE_FILTER_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { useFilterField } from "./FilterField.hook";
import type { FilterFieldProps } from "./FilterField.types";
import styles from "./FilterField.module.scss";

export function FilterField(props: FilterFieldProps) {
  const { value, onChange, label, placeholder, filterType, isMultiSelect = false, disabled = false, className } = props;
  const resolvedPlaceholder =
    placeholder ?? TABLE_FILTER_TEXT.placeholder(label ?? (filterType === "date" ? TABLE_FILTER_TEXT.dateLabel : TABLE_FILTER_TEXT.defaultLabel));

  if (filterType === "date") {
    return (
      <div className={cx(styles.root, className)}>
        <input
          type="date"
          className={styles.input}
          value={value}
          disabled={disabled}
          aria-label={resolvedPlaceholder}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    );
  }

  return <OptionFilterField {...props} placeholder={resolvedPlaceholder} isMultiSelect={isMultiSelect} disabled={disabled} />;
}

function OptionFilterField(props: FilterFieldProps) {
  const { value, placeholder, isMultiSelect, disabled, className } = props;
  const f = useFilterField(props);
  const showChips = isMultiSelect && f.selectedValues.length > 0;
  const [firstValue, ...restValues] = f.selectedValues;

  return (
    <div ref={f.containerRef} className={cx(styles.root, className)}>
      {showChips ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={f.isOpen}
          className={cx(styles.input, styles.chipInput, disabled && styles.disabled)}
          onClick={f.toggleOpen}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              f.toggleOpen();
            }
          }}
        >
          <Chip label={f.labelOf(firstValue)} onRemove={() => f.removeValue(firstValue)} />
          {restValues.length > 0 && (
            <span className={styles.moreChip} title={restValues.map(f.labelOf).join(", ")}>
              +{restValues.length}
            </span>
          )}
        </div>
      ) : (
        <input
          ref={f.inputRef}
          type="text"
          className={styles.input}
          value={f.displayValue}
          placeholder={placeholder}
          aria-label={placeholder}
          disabled={disabled}
          readOnly={!f.allowsTyping}
          onChange={(e) => f.handleInput(e.target.value)}
          onFocus={() => !f.allowsTyping && f.open()}
          onClick={() => !f.allowsTyping && f.open()}
          onKeyDown={(e) => e.key === "Escape" && f.close()}
        />
      )}

      <div className={styles.adornments}>
        {value && !disabled && (
          <button type="button" className={styles.iconButton} onClick={f.clear} aria-label={TABLE_FILTER_TEXT.clear}>
            <X size={14} />
          </button>
        )}
        {f.hasDropdown && !disabled && (
          <button type="button" className={styles.iconButton} onClick={f.toggleOpen} aria-label={TABLE_FILTER_TEXT.toggleOptions}>
            <ChevronDown size={16} className={cx(styles.chevron, f.isOpen && styles.chevronOpen)} />
          </button>
        )}
      </div>

      {f.isOpen && (
        <div className={styles.menu} role="listbox" aria-multiselectable={isMultiSelect}>
          {f.visibleOptions.length === 0 ? (
            <div className={styles.empty}>{TABLE_FILTER_TEXT.noMatches(f.searchTerm)}</div>
          ) : (
            f.visibleOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={f.isSelected(option)}
                className={cx(styles.option, f.isSelected(option) && styles.optionSelected)}
                onClick={() => f.selectOption(option)}
              >
                {isMultiSelect && <input type="checkbox" checked={f.isSelected(option)} readOnly tabIndex={-1} />}
                <span>{option.label}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className={styles.chip}>
      <span className={styles.chipLabel}>{label}</span>
      <button
        type="button"
        className={styles.chipRemove}
        aria-label={TABLE_FILTER_TEXT.remove(label)}
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
      >
        <X size={12} />
      </button>
    </span>
  );
}
