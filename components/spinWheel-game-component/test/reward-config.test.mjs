import test from "node:test";
import assert from "node:assert/strict";
import { loadPrizes } from "../src/api/reward-config.ts";

test("loadPrizes posts the rewardActivityId and returns the list", async () => {
  const calls = [];
  const request = async (path, init) => { calls.push([path, init]); return [{ id: 1, name: "PA" }]; };
  const prizes = await loadPrizes(request, "ra-1", "runtime");
  assert.deepEqual(prizes, [{ id: 1, name: "PA" }]);
  assert.equal(calls[0][0], "/api/v1/runtime/activity/rewardConfigList");
  assert.equal(calls[0][1].body, JSON.stringify({ rewardActivityId: "ra-1" }));
});

test("loadPrizes falls back to placeholders in preview when offline", async () => {
  const request = async () => { throw new Error("offline"); };
  const prizes = await loadPrizes(request, "ra-1", "preview");
  assert.equal(prizes.length, 8);
  assert.equal(prizes[0].name, "PA");
});

test("loadPrizes returns [] in runtime when the call fails", async () => {
  const request = async () => { throw new Error("boom"); };
  assert.deepEqual(await loadPrizes(request, "ra-1", "runtime"), []);
});
