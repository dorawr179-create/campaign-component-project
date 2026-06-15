import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { RuntimeContextProvider } from "@campaign/component-sdk";

test("pageContainer renders its children via renderChild", async () => {
  const PageContainer = (await import("../dist/index.js")).default;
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
        React.createElement(PageContainer, {}),
      ),
    );
  });
  const json = JSON.stringify(tree.toJSON());
  assert.match(json, /child-1/);
  assert.match(json, /child-2/);
});

test("pageContainer renders the configured page title", async () => {
  const PageContainer = (await import("../dist/index.js")).default;
  const value = {
    mode: "preview",
    services: {},
    childInstanceIds: [],
    renderChild: (id) => React.createElement("text", { key: id }, id),
  };
  let tree;
  act(() => {
    tree = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value },
        React.createElement(PageContainer, { title: "新人专享活动" }),
      ),
    );
  });
  assert.match(JSON.stringify(tree.toJSON()), /新人专享活动/);
});
