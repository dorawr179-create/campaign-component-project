import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("spin-wheel is a leaf component with validation", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  assert.equal(manifest.type, "component");
  assert.equal(manifest.capabilities.validate, true);

  const mod = await import("../dist/index.js");
  assert.equal(typeof mod.default, "function");
  assert.equal(mod.validateProperties({ poolId: "", buttonText: "" }).length, 2);
  assert.deepEqual(mod.validateProperties({ poolId: "p1", buttonText: "Go" }), []);
});
