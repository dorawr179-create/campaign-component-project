export type ControlType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "switch"
  | "list"
  | "rewardCells";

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
  itemFields?: PropertyField[]; // for `list`: the sub-fields of each row
  default?: unknown; // optional default value (used by `list`)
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
  "list",
  "rewardCells",
];
