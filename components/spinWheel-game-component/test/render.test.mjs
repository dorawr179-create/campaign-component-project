import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { RuntimeContextProvider } from "@campaign/component-sdk";

const cells = [
  { id: 1, image: "https://img/a.png", color: "#FDE68A", label: "Prize A" },
  { id: 2, image: "https://img/b.png", color: "#FCA5A5", label: "Prize B" },
  { id: 3, image: "https://img/c.png", color: "#A7F3D0", label: "Prize C" },
  { id: 4, image: "https://img/d.png", color: "#93C5FD", label: "Prize D" },
  { id: 5, image: "https://img/e.png", color: "#C4B5FD", label: "Prize E" },
  { id: 6, image: "https://img/f.png", color: "#F9A8D4", label: "Prize F" },
  { id: 7, image: "https://img/g.png", color: "#FCD34D", label: "Prize G" },
  { id: 8, image: "https://img/h.png", color: "#67E8F9", label: "Prize H" },
];

const prizesFromServer = cells.map((c) => ({ id: c.id, name: c.label }));

function makeValue(drawPrizeId, tracked = []) {
  return {
    mode: "preview",
    services: {
      request: async (path) => {
        if (path.endsWith("/rewardConfigList")) return prizesFromServer;
        if (path.endsWith("/draw")) return { prizeId: drawPrizeId };
        throw new Error("unexpected path: " + path);
      },
      track: (e) => tracked.push(e),
      navigate: () => {},
      identity: async () => ({ userId: "test" }),
    },
    childInstanceIds: [],
    renderChild: () => null,
  };
}

function collectText(renderer) {
  const texts = [];
  function walk(node) {
    if (typeof node === "string") { texts.push(node); return; }
    if (node && Array.isArray(node.children)) node.children.forEach(walk);
  }
  walk(renderer.root);
  return texts;
}

test("renders 8 cells by id and the center button", async () => {
  const SpinWheel = (await import("../dist/index.js")).default;
  const customCells = Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    image: "",
    color: "#eee",
    label: `C${i + 1}`,
  }));
  let renderer;
  act(() => {
    renderer = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value: makeValue(1) },
        React.createElement(SpinWheel, {
          rewardActivityId: "ra-1",
          buttonText: "抽奖",
          cells: customCells,
        }),
      ),
    );
  });
  const labels = collectText(renderer);
  assert.ok(labels.includes("抽奖"), "center button shows buttonText");
  assert.ok(labels.includes("C1"), "first cell label rendered");
  assert.ok(labels.includes("C8"), "last cell label rendered");
  for (let perim = 0; perim < 8; perim++) {
    // findByProps throws if the element does not exist — use it as an existence check.
    renderer.root.findByProps({ testID: `prize-cell-${perim}` });
  }
  // findByProps throws if the spin-button is absent.
  renderer.root.findByProps({ testID: "spin-button" });
});

test("places a prize at the slot its id selects and renders its image", async () => {
  const SpinWheel = (await import("../dist/index.js")).default;
  let renderer;
  act(() => {
    renderer = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value: makeValue(1) },
        React.createElement(SpinWheel, {
          rewardActivityId: "ra-1",
          buttonText: "抽奖",
          cells,
        }),
      ),
    );
  });
  // Cell id=3 sits at perimeter slot 2 (id - 1).
  const cell = renderer.root.findByProps({ testID: "prize-cell-2" });
  const image = cell.findByProps({ testID: "prize-image-3" });
  assert.equal(image.props.source.uri, "https://img/c.png");
});

test("pressing draw lands on the matching id and shows that prize's name", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const SpinWheel = (await import("../dist/index.js")).default;
  const tracked = [];
  const value = makeValue(3, tracked);

  let renderer;
  act(() => {
    renderer = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value },
        React.createElement(SpinWheel, {
          rewardActivityId: "ra-1",
          buttonText: "抽奖",
          cells,
        }),
      ),
    );
  });
  // Let loadPrizes resolve so prizes state is populated before onSpin captures it.
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });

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
  const value = makeValue(99);

  let renderer;
  act(() => {
    renderer = TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value },
        React.createElement(SpinWheel, {
          rewardActivityId: "ra-1",
          buttonText: "抽奖",
          cells,
        }),
      ),
    );
  });
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });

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
