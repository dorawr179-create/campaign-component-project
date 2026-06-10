import { SUPPORTED_CONTROLS } from "./property-schema.js";
import type { ControlType, PropertySchema } from "./property-schema.js";

export type ComponentType = "pageContainer" | "layout" | "logic" | "component";

export interface ComponentCapabilities {
  render: boolean;
  propertyForm: boolean;
  validate: boolean;
}

export interface ComponentManifest {
  name: string;
  displayName: string;
  type: ComponentType;
  entry: "index.js";
  runtimeApiVersion: number;
  capabilities: ComponentCapabilities;
  propertySchema?: PropertySchema;
}

const COMPONENT_TYPES: ComponentType[] = [
  "pageContainer",
  "layout",
  "logic",
  "component",
];

export function assertManifest(manifest: unknown): asserts manifest is ComponentManifest {
  if (typeof manifest !== "object" || manifest === null || Array.isArray(manifest)) {
    throw new Error("manifest must be a JSON object");
  }
  const m = manifest as Record<string, unknown>;

  if (typeof m.name !== "string" || m.name.length === 0) {
    throw new Error("manifest.name must be a non-empty string");
  }
  if (typeof m.displayName !== "string" || m.displayName.length === 0) {
    throw new Error("manifest.displayName must be a non-empty string");
  }
  if (!COMPONENT_TYPES.includes(m.type as ComponentType)) {
    throw new Error(`manifest.type must be one of ${COMPONENT_TYPES.join(", ")}`);
  }
  if (m.entry !== "index.js") {
    throw new Error('manifest.entry must be "index.js"');
  }
  if (typeof m.runtimeApiVersion !== "number" || !Number.isInteger(m.runtimeApiVersion)) {
    throw new Error("manifest.runtimeApiVersion must be an integer");
  }

  const caps = m.capabilities as Record<string, unknown> | undefined;
  if (typeof caps !== "object" || caps === null) {
    throw new Error("manifest.capabilities must be an object");
  }
  for (const flag of ["render", "propertyForm", "validate"]) {
    if (typeof caps[flag] !== "boolean") {
      throw new Error(`manifest.capabilities.${flag} must be a boolean`);
    }
  }

  if (caps.propertyForm === true) {
    const schema = m.propertySchema as PropertySchema | undefined;
    if (typeof schema !== "object" || schema === null || !Array.isArray(schema.fields)) {
      throw new Error(
        "propertySchema is required when capabilities.propertyForm is true",
      );
    }
    for (const field of schema.fields) {
      if (typeof field.key !== "string" || typeof field.label !== "string") {
        throw new Error("each propertySchema field needs string key and label");
      }
      if (!SUPPORTED_CONTROLS.includes(field.control as ControlType)) {
        throw new Error(`unsupported control: ${String(field.control)}`);
      }
    }
  }
}
