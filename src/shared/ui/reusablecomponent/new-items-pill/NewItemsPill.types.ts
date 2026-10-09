export interface NewItemsPillProps {
  /** e.g. "12 new campaigns". */
  label: string;
  onShow: () => void;
  /** Default "Show". */
  actionLabel?: string;
  /** Position it (it floats at the bottom centre of the nearest positioned parent). */
  className?: string;
}
