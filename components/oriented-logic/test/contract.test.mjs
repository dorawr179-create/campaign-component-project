import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("oriented-logic exposes render + validate capabilities", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  assert.equal(manifest.type, "logic");
  assert.equal(manifest.capabilities.validate, true);

  const mod = await import("../dist/index.js");
  assert.equal(typeof mod.default, "function");
  assert.equal(typeof mod.validateProperties, "function");
  assert.deepEqual(mod.validateProperties({ condition: "always" }), []);
  assert.equal(mod.validateProperties({ condition: "bogus" }).length, 1);
});
