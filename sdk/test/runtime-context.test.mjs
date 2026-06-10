import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import {
  RuntimeContextProvider,
  useRuntimeContext,
} from "../dist/runtime-context.js";

function Probe({ onContext }) {
  onContext(useRuntimeContext());
  return null;
}

test("useRuntimeContext returns the host-provided context", () => {
  let captured;
  const value = {
    mode: "preview",
    services: {},
    childInstanceIds: ["a", "b"],
    renderChild: () => null,
  };
  act(() => {
    TestRenderer.create(
      React.createElement(
        RuntimeContextProvider,
        { value },
        React.createElement(Probe, { onContext: (c) => (captured = c) }),
      ),
    );
  });
  assert.equal(captured.mode, "preview");
  assert.deepEqual(captured.childInstanceIds, ["a", "b"]);
});

test("useRuntimeContext throws when no provider is present", () => {
  assert.throws(
    () => {
      act(() => {
        TestRenderer.create(
          React.createElement(Probe, { onContext: () => {} }),
        );
      });
    },
    /useRuntimeContext must be used within a RuntimeContextProvider/,
  );
});
