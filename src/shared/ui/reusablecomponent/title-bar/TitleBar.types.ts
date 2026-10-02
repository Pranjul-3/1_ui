import type { ReactNode } from "react";

export type TitleBarHeadingLevel = 1 | 2 | 3;

export interface TitleBarProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Shown before the title, e.g. an icon or a back button. */
  leading?: ReactNode;
  /** Right side, e.g. buttons. Wraps under the title on small screens. */
  actions?: ReactNode;
  /** Heading tag. Default 2: the page already has one h1 per document. */
  headingLevel?: TitleBarHeadingLevel;
  className?: string;
}
