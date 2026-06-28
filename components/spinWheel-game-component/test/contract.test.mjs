import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("manifest exposes rewardActivityId/buttonText/cells(rewardCells) and validates", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  assert.equal(manifest.type, "component");
  assert.equal(manifest.capabilities.validate, true);

  const fields = manifest.propertySchema.fields;
  const raField = fields.find((f) => f.key === "rewardActivityId");
  assert.equal(raField.control, "text");
  assert.equal(raField.required, true);

  const btnField = fields.find((f) => f.key === "buttonText");
  assert.equal(btnField.control, "text");
  assert.equal(btnField.required, true);

  const cellsField = fields.find((f) => f.key === "cells");
  assert.equal(cellsField.control, "rewardCells");
  assert.deepEqual(
    cellsField.itemFields.map((f) => f.key),
    ["image", "color", "label"],
  );
  assert.deepEqual(cellsField.default, []);

  const mod = await import("../dist/index.js");
  assert.equal(typeof mod.default, "function");

  // rewardActivityId + buttonText are required; cells is not validated
  assert.equal(
    mod.validateProperties({ rewardActivityId: "", buttonText: "", cells: [] }).length,
    2,
  );
  assert.deepEqual(
    mod.validateProperties({ rewardActivityId: "ra-1", buttonText: "Go", cells: [] }),
    [],
  );
});
