import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("build output exposes the component runtime contract", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  const component = await import("../dist/index.js");

  assert.equal(manifest.name, "spinWheel-game-component");
  assert.equal(manifest.type, "component");
  assert.equal(manifest.entry, "index.js");
  assert.deepEqual(manifest.capabilities, ["mount", "update", "unmount"]);
  assert.equal(typeof component.mount, "function");
  assert.equal(typeof component.update, "function");
  assert.equal(typeof component.unmount, "function");
});
