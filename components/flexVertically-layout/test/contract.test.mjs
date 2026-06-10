import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("build output satisfies the RN capability contract", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  assert.equal(manifest.name, "flexVertically-layout");
  assert.equal(manifest.type, "layout");
  assert.equal(manifest.entry, "index.js");
  assert.equal(manifest.runtimeApiVersion, 1);
  assert.equal(manifest.capabilities.render, true);

  const source = await readFile("dist/index.js", "utf8");
  // react / react-native must be externalized (imported, not bundled).
  assert.match(source, /from\s*["']react-native["']/);
  assert.match(source, /from\s*["']@campaign\/component-sdk["']/);
});
