// Resolves the externalized "react-native" import to react-native-web for tests.
import { register } from "node:module";
register("./rn-loader.mjs", import.meta.url);

// react-native-web's Image component calls `new window.Image()` (a browser
// DOM API) inside a useEffect. Provide a minimal stub so the component renders
// without crashing in the Node test environment.
if (typeof globalThis.window === "undefined") {
  class MockHTMLImage {
    constructor() {}
    set onload(fn) { this._onload = fn; }
    get onload() { return this._onload; }
    set onerror(fn) { this._onerror = fn; }
    get onerror() { return this._onerror; }
    set src(_v) {}
    decode() { return Promise.resolve(); }
  }
  globalThis.window = { Image: MockHTMLImage };
}
