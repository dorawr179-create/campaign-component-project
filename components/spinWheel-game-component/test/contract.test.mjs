import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("manifest exposes id/name/image/color prize fields and validates", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  assert.equal(manifest.type, "component");
  assert.equal(manifest.capabilities.validate, true);

  const prizes = manifest.propertySchema.fields.find((f) => f.key === "prizes");
  assert.equal(prizes.control, "list");
  assert.deepEqual(
    prizes.itemFields.map((f) => f.key),
    ["id", "name", "image", "color"],
  );
  assert.equal(prizes.default.length, 8);
  assert.deepEqual(
    prizes.default.map((p) => p.id),
    ["1", "2", "3", "4", "5", "6", "7", "8"],
  );

  const mod = await import("../dist/index.js");
  assert.equal(typeof mod.default, "function");
  assert.equal(
    mod.validateProperties({ poolId: "", buttonText: "", prizes: [] }).length,
    3,
  );
  assert.deepEqual(
    mod.validateProperties({
      poolId: "p1",
      buttonText: "Go",
      prizes: [{ id: "1", name: "Prize A", image: "", color: "#fff" }],
    }),
    [],
  );
});
