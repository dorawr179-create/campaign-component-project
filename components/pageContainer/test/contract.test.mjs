import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("build output satisfies the RN capability contract", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  assert.equal(manifest.name, "pageContainer");
  assert.equal(manifest.type, "pageContainer");
  assert.equal(manifest.entry, "index.js");
  assert.equal(manifest.runtimeApiVersion, 1);
  assert.equal(manifest.capabilities.render, true);

  const source = await readFile("dist/index.js", "utf8");
  // react / react-native must be externalized (imported, not bundled).
  assert.match(source, /from\s*["']react-native["']/);
  assert.match(source, /from\s*["']@campaign\/component-sdk["']/);
});

test("manifest declares the page title business field", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  const fields = manifest.propertySchema.fields;
  const title = fields.find((f) => f.key === "title");
  assert.ok(title, "expected a title field in propertySchema");
  assert.equal(title.control, "text");
  assert.equal(title.required, true);
  assert.ok(
    fields.find((f) => f.key === "backgroundColor"),
    "backgroundColor must still be present",
  );
});
