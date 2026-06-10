# campaign-component-project

React Native campaign components conforming to the capability contract
(see marketing_gundam_workspace specs). Each component default-exports a
pure-JS RN component, declares a `propertySchema`, and externalizes
`react`, `react-native`, and `@campaign/component-sdk`.

## Layout
- `sdk/` — `@campaign/component-sdk` (useRuntimeContext, types, assertManifest)
- `build/` — shared esbuild bundler (externals + manifest validation)
- `components/<name>/` — one component per directory, built to `dist/index.js` + `dist/manifest.json`

## Build & test
- Single component: `cd components/<name> && npm install && npm test`
- All: `node scripts/build-all.mjs`
