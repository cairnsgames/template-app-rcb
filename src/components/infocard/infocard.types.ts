import { ReactNode } from "react";

export type InfoCardProps = {
  title?: ReactNode;
  text?: ReactNode;
  message?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export type InfoCardSectionProps = {
  children?: ReactNode;
};
