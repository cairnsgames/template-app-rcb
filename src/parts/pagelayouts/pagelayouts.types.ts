import { CSSProperties, ReactNode } from "react";

export type PageLayoutProps = {
  className?: string;
  style?: CSSProperties;
  /** Unused; kept for existing callers. */
  position?: string;
  children?: ReactNode;
};
