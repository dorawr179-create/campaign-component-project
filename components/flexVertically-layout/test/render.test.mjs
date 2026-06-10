import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { RuntimeContextProvider } from "@campaign/component-sdk";

test("flexVertically-layout renders its children via renderChild", async () => {
  const FlexVerticalLayout = (await import("../dist/index.js")).default;
  const value = {
    mode: "preview",
    services: {},
    childInstanceIds: ["child-1", "child-2"],
    renderChild: (id) => React.createElement("text", { key: id }, id),
  };
  let tree;
  act(() => {
    tree = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value },
        React.createElement(FlexVerticalLayout, {}),
      ),
    );
  });
  const json = JSON.stringify(tree.toJSON());
  assert.match(json, /child-1/);
  assert.match(json, /child-2/);
});
