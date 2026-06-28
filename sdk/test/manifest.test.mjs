import assert from "node:assert/strict";
import test from "node:test";
import { assertManifest } from "../dist/manifest.js";

const valid = {
  name: "pageContainer",
  displayName: "Page Container",
  type: "pageContainer",
  entry: "index.js",
  runtimeApiVersion: 1,
  capabilities: { render: true, propertyForm: true, validate: false },
  propertySchema: { fields: [] },
};

test("assertManifest accepts a well-formed manifest", () => {
  assert.doesNotThrow(() => assertManifest(valid));
});

test("assertManifest rejects an unknown type", () => {
  assert.throws(
    () => assertManifest({ ...valid, type: "widget" }),
    /manifest.type must be one of/,
  );
});

test("assertManifest requires propertySchema when propertyForm is true", () => {
  const { propertySchema, ...rest } = valid;
  assert.throws(
    () => assertManifest(rest),
    /propertySchema is required when capabilities.propertyForm is true/,
  );
});

test("assertManifest rejects an unknown field control", () => {
  assert.throws(
    () =>
      assertManifest({
        ...valid,
        propertySchema: { fields: [{ key: "x", label: "X", control: "color" }] },
      }),
    /unsupported control: color/,
  );
});

test("assertManifest accepts the list control", () => {
  assert.doesNotThrow(() =>
    assertManifest({
      ...valid,
      propertySchema: {
        fields: [
          {
            key: "prizes",
            label: "Prizes",
            control: "list",
            itemFields: [{ key: "name", label: "Name", control: "text" }],
          },
        ],
      },
    }),
  );
});

test("assertManifest accepts the rewardCells control with itemFields", () => {
  assert.doesNotThrow(() =>
    assertManifest({
      ...valid,
      propertySchema: {
        fields: [
          {
            key: "cells",
            label: "Reward Cells",
            control: "rewardCells",
            itemFields: [
              { key: "id", label: "ID", control: "number" },
              { key: "name", label: "Name", control: "text" },
              { key: "image", label: "Image", control: "text" },
            ],
          },
        ],
      },
    }),
  );
});
