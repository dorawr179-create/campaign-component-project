export type ControlType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "switch";

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface PropertyField {
  key: string;
  label: string;
  control: ControlType;
  required?: boolean;
  options?: SelectOption[];
  min?: number;
  max?: number;
  pattern?: string;
}

export interface PropertySchema {
  fields: PropertyField[];
}

export const SUPPORTED_CONTROLS: ControlType[] = [
  "text",
  "textarea",
  "number",
  "select",
  "switch",
];
