import { CSSProperties, ReactNode } from "react";

export type InfoBoxProps = {
  children?: ReactNode;
};

export type InfoBoxHeaderProps = {
  children?: ReactNode;
  /** Injected by `InfoBox`. */
  isOpen?: boolean;
  /** Injected by `InfoBox`. */
  toggleBox?: () => void;
  variant?: string;
  className?: string;
  style?: CSSProperties;
};

export type InfoBoxBodyProps = {
  children?: ReactNode;
  /** Injected by `InfoBox`. */
  isOpen?: boolean;
  className?: string;
  style?: CSSProperties;
};
