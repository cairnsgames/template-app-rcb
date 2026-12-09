import { ChangeEvent, CSSProperties, ElementType } from "react";

export type FormFieldType =
  | "checkbox"
  | "check"
  | "radio"
  | "radiogroup"
  | "tel"
  | "email"
  | "textarea"
  | "text"
  | "password"
  | "label"
  | "select"
  | "layout";

export type FormFieldValue = string | boolean;

export type FormValues = Record<string, FormFieldValue>;

export type FormFieldChangeEvent = ChangeEvent<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>;

export type FormSelectOption = { value: string | number; label: string };

export type FormField = {
  id?: string;
  name: string;
  label?: string;
  type: FormFieldType;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  /** Column widths (react-bootstrap grid). */
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  feedbackType?: "valid" | "invalid";
  feedback?: string;
  /** Message shown when the field is invalid. */
  invalid?: string;
  /** Message shown when the field is valid. */
  valid?: string;
  /** `select` only. */
  options?: FormSelectOption[];
  /** `layout` only: nested fields rendered in one row. */
  fields?: FormField[];
  onChange?: (event: FormFieldChangeEvent) => void;
};

export type FormConfig = {
  fields: FormField[];
};

export type FormProps = {
  config: FormConfig;
  values?: FormValues;
  onSubmit: (values: FormValues) => void;
};

/** Props of a single rendered control: its field definition plus the controlled value. */
export type FormControlProps = FormField & {
  value?: FormFieldValue;
};
