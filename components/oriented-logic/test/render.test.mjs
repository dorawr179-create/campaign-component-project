import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { RuntimeContextProvider } from "@campaign/component-sdk";

async function renderWith(props, services) {
  const OrientedLogic = (await import("../dist/index.js")).default;
  const value = {
    mode: "preview",
    services,
    childInstanceIds: ["c1"],
    renderChild: (id) => React.createElement("text", { key: id }, id),
  };
  let tree;
  await act(async () => {
    tree = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value },
        React.createElement(OrientedLogic, props),
      ),
    );
  });
  return JSON.stringify(tree.toJSON());
}

test("always-condition renders children", async () => {
  const json = await renderWith(
    { condition: "always" },
    { identity: async () => ({ userId: "u1" }) },
  );
  assert.match(json, /c1/);
});

test("loggedIn-condition with no identity renders fallback", async () => {
  const json = await renderWith(
    { condition: "loggedIn", fallbackText: "please log in" },
    { identity: async () => { throw new Error("anon"); } },
  );
  assert.match(json, /please log in/);
});
