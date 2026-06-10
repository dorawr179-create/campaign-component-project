import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { RuntimeContextProvider } from "@campaign/component-sdk";

test("pressing spin draws from lottery and shows the prize", async () => {
  const SpinWheel = (await import("../dist/index.js")).default;
  const tracked = [];
  const value = {
    mode: "preview",
    services: {
      lottery: { draw: async () => ({ prizeId: "prize-7" }) },
      track: (e) => tracked.push(e),
    },
    childInstanceIds: [],
    renderChild: () => null,
  };
  let renderer;
  act(() => {
    renderer = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value },
        React.createElement(SpinWheel, { poolId: "p1", buttonText: "Spin" }),
      ),
    );
  });
  const button = renderer.root.findByProps({ accessibilityRole: "button" });
  await act(async () => {
    button.props.onPress();
  });
  const json = JSON.stringify(renderer.toJSON());
  assert.match(json, /prize-7/);
  assert.equal(tracked.length, 1);
  assert.equal(tracked[0].name, "spin");
});
