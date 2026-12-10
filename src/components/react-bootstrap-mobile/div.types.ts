import { HTMLAttributes, ReactNode } from "react";

export type DivProps = {
  children?: ReactNode;
  /** When set, a close button is shown; called after the hide animation. */
  onHide?: () => void;
} & HTMLAttributes<HTMLDivElement>;
