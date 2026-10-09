export interface NewItemsPillProps {
  /** Text next to the count, e.g. "new campaigns" (or the whole text when `count` is left out). */
  label: string;
  /** Shown in a bubble before the label. */
  count?: number;
  onShow: () => void;
  /** Default "Show". */
  actionLabel?: string;
  /** Accessible name, e.g. "12 new campaigns. Show". Default: count + label + action. */
  ariaLabel?: string;
  /** Position it (it floats at the bottom centre of the nearest positioned parent). */
  className?: string;
}
