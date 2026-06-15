import { build } from "esbuild";
import { copyFile, mkdir, readFile, rm } from "node:fs/promises";
import { resolve } from "node:path";

const packageRoot = resolve(import.meta.dirname, "..");
const distDir = resolve(packageRoot, "dist");
const srcEntry = resolve(packageRoot, "src/index.tsx");
const srcManifest = resolve(packageRoot, "manifest.json");

function assertManifest(manifest) {
  if (typeof manifest !== "object" || manifest === null || Array.isArray(manifest)) {
    throw new Error("manifest.json must contain a JSON object");
  }
  if (manifest.name !== "pageContainer") {
    throw new Error('manifest name must be "pageContainer"');
  }
  if (manifest.entry !== "index.js") {
    throw new Error('manifest entry must be "index.js"');
  }
  if (typeof manifest.runtimeApiVersion !== "number") {
    throw new Error("manifest.runtimeApiVersion must be a number");
  }
  if (
    typeof manifest.capabilities !== "object" ||
    manifest.capabilities === null ||
    Array.isArray(manifest.capabilities)
  ) {
    throw new Error("manifest.capabilities must be an object");
  }
}

async function buildComponent() {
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
    external: ["react", "react/jsx-runtime", "react-native", "@campaign/component-sdk"],
    logLevel: "info",
  });

  const manifest = JSON.parse(await readFile(srcManifest, "utf8"));
  assertManifest(manifest);
  await copyFile(srcManifest, resolve(distDir, "manifest.json"));
}

buildComponent().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
