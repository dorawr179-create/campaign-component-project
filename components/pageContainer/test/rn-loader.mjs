import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

// Resolve runtime singletons against THIS component's node_modules so the
// component, the file:-linked SDK, and react-test-renderer all share one copy
// of React. Without this, the SDK (linked via file:../../sdk) loads its own
// react and hooks fail with "Cannot read properties of null (reading
// 'useContext')". Also aliases the externalized "react-native" to
// react-native-web for the DOM-less test renderer.
const require = createRequire(import.meta.url);

const PINNED = {
  react: "react",
  "react/jsx-runtime": "react/jsx-runtime",
  "react-dom": "react-dom",
  "react-native": "react-native-web",
};

export async function resolve(specifier, context, nextResolve) {
  const target = PINNED[specifier];
  if (target !== undefined) {
    return {
      url: pathToFileURL(require.resolve(target)).href,
      shortCircuit: true,
    };
  }
  return nextResolve(specifier, context);
}
