import test from "node:test";
import assert from "node:assert/strict";
import { draw } from "../src/api/draw.ts";

test("draw posts rewardActivityId and returns prizeId", async () => {
  const request = async (path, init) => {
    assert.equal(path, "/api/v1/runtime/activity/draw");
    assert.equal(init.body, JSON.stringify({ rewardActivityId: "ra-1" }));
    return { prizeId: 5 };
  };
  assert.equal(await draw(request, "ra-1", "runtime"), 5);
});

test("draw falls back to a local 1..8 in preview when offline", async () => {
  const request = async () => { throw new Error("offline"); };
  const id = await draw(request, "ra-1", "preview");
  assert.ok(id >= 1 && id <= 8);
});

test("draw rethrows in runtime when the call fails", async () => {
  const request = async () => { throw new Error("boom"); };
  await assert.rejects(() => draw(request, "ra-1", "runtime"));
});
