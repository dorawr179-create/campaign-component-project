import { build } from "esbuild";
import { copyFile, mkdir, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);

/** Bundle one component package into dist/index.js + dist/manifest.json. */
export async function buildComponent(packageRoot) {
  const distDir = resolve(packageRoot, "dist");
  const srcEntry = resolve(packageRoot, "src/index.tsx");
  const srcManifest = resolve(packageRoot, "manifest.json");

  await rm(distDir, { recursive: true, force: true });
  await mkdir(distDir, { recursive: true });

  await build({
    entryPoints: [srcEntry],
    outfile: resolve(distDir, "index.js"),
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2022",
    jsx: "automatic",
    // Host provides these singletons at runtime.
    external: ["react", "react/jsx-runtime", "react-native", "@campaign/component-sdk"],
    logLevel: "info",
  });

  // Validate the manifest using the SDK's assertManifest, then copy it.
  const manifest = JSON.parse(await readFile(srcManifest, "utf8"));
  const sdkPath = require.resolve("@campaign/component-sdk", { paths: [packageRoot] });
  const { assertManifest } = await import(pathToFileURL(sdkPath).href);
  assertManifest(manifest);
  await copyFile(srcManifest, resolve(distDir, "manifest.json"));
}
