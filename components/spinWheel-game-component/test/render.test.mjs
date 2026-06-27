import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { RuntimeContextProvider } from "@campaign/component-sdk";

const prizes = [
  { id: "1", name: "Prize A", image: "https://img/a.png", color: "#FDE68A" },
  { id: "2", name: "Prize B", image: "https://img/b.png", color: "#FCA5A5" },
  { id: "3", name: "Prize C", image: "https://img/c.png", color: "#A7F3D0" },
  { id: "4", name: "Prize D", image: "https://img/d.png", color: "#93C5FD" },
  { id: "5", name: "Prize E", image: "https://img/e.png", color: "#C4B5FD" },
  { id: "6", name: "Prize F", image: "https://img/f.png", color: "#F9A8D4" },
  { id: "7", name: "Prize G", image: "https://img/g.png", color: "#FCD34D" },
  { id: "8", name: "Prize H", image: "https://img/h.png", color: "#67E8F9" },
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

test("places a prize at the slot its id selects and renders its image", async () => {
  const SpinWheel = (await import("../dist/index.js")).default;
  const value = {
    mode: "preview",
    services: { lottery: { draw: async () => ({ prizeId: 1 }) }, track: () => {} },
    childInstanceIds: [],
    renderChild: () => null,
  };
  const renderer = renderWheel(SpinWheel, value);
  // Prize id "3" sits at perimeter slot 2 (id - 1).
  const cell = renderer.root.findByProps({ testID: "prize-cell-2" });
  const image = cell.findByProps({ testID: "prize-image-3" });
  assert.equal(image.props.source.uri, "https://img/c.png");
});

test("pressing draw lands on the matching id and shows that prize's name", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const SpinWheel = (await import("../dist/index.js")).default;
  const tracked = [];
  const value = {
    mode: "preview",
    services: {
      lottery: { draw: async () => ({ prizeId: 3 }) },
      track: (e) => tracked.push(e),
    },
    childInstanceIds: [],
    renderChild: () => null,
  };

  const renderer = renderWheel(SpinWheel, value);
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

  assert.equal(renderer.root.findAllByProps({ testID: "spin-modal" }).length, 1);
  assert.equal(
    renderer.root.findByProps({ testID: "spin-result" }).props.children,
    "Prize C",
  );
  assert.equal(tracked.length, 1);
  assert.equal(tracked[0].name, "spin");
  assert.equal(tracked[0].payload.prizeId, 3);
});

test("an out-of-range prizeId still reveals a modal without crashing", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const SpinWheel = (await import("../dist/index.js")).default;
  const value = {
    mode: "preview",
    services: { lottery: { draw: async () => ({ prizeId: 99 }) }, track: () => {} },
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

  assert.equal(renderer.root.findAllByProps({ testID: "spin-modal" }).length, 1);
  assert.equal(
    renderer.root.findByProps({ testID: "spin-result" }).props.children,
    "99",
  );
});
