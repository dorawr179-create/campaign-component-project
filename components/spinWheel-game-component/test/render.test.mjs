import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { RuntimeContextProvider } from "@campaign/component-sdk";

const prizes = [
  { id: "A", name: "Prize A", emoji: "🎁", color: "#FDE68A" },
  { id: "B", name: "Prize B", emoji: "🎉", color: "#FCA5A5" },
  { id: "C", name: "Prize C", emoji: "🍀", color: "#A7F3D0" },
  { id: "D", name: "Prize D", emoji: "⭐", color: "#93C5FD" },
  { id: "E", name: "Prize E", emoji: "💎", color: "#C4B5FD" },
  { id: "F", name: "Prize F", emoji: "🍬", color: "#F9A8D4" },
  { id: "G", name: "Prize G", emoji: "🏆", color: "#FCD34D" },
  { id: "H", name: "Prize H", emoji: "🎈", color: "#67E8F9" },
];

function renderWheel(SpinWheel, value) {
  let renderer;
  act(() => {
    renderer = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value },
        React.createElement(SpinWheel, { poolId: "p1", buttonText: "抽奖", prizes }),
      ),
    );
  });
  return renderer;
}

test("pressing draw lands on the won prize and shows the result modal", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const SpinWheel = (await import("../dist/index.js")).default;
  const tracked = [];
  const value = {
    mode: "preview",
    services: {
      lottery: { draw: async () => ({ prizeId: "C" }) },
      track: (e) => tracked.push(e),
    },
    childInstanceIds: [],
    renderChild: () => null,
  };

  const renderer = renderWheel(SpinWheel, value);

  // No modal before drawing.
  assert.equal(renderer.root.findAllByProps({ testID: "spin-modal" }).length, 0);

  const button = renderer.root.findByProps({ testID: "spin-button" });
  await act(async () => {
    button.props.onPress();
    await Promise.resolve();
    await Promise.resolve();
  });
  await act(async () => {
    t.mock.timers.tick(20000);
  });

  const modal = renderer.root.findAllByProps({ testID: "spin-modal" });
  assert.equal(modal.length, 1);
  const result = renderer.root.findByProps({ testID: "spin-result" });
  assert.equal(result.props.children, "Prize C");
  assert.equal(tracked.length, 1);
  assert.equal(tracked[0].name, "spin");
  assert.equal(tracked[0].payload.prizeId, "C");
});

test("an unknown prizeId still reveals a modal without crashing", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const SpinWheel = (await import("../dist/index.js")).default;
  const value = {
    mode: "preview",
    services: {
      lottery: { draw: async () => ({ prizeId: "preview-prize" }) },
      track: () => {},
    },
    childInstanceIds: [],
    renderChild: () => null,
  };

  const renderer = renderWheel(SpinWheel, value);
  const button = renderer.root.findByProps({ testID: "spin-button" });
  await act(async () => {
    button.props.onPress();
    await Promise.resolve();
    await Promise.resolve();
  });
  await act(async () => {
    t.mock.timers.tick(20000);
  });

  const result = renderer.root.findByProps({ testID: "spin-result" });
  assert.equal(result.props.children, "preview-prize");
});
