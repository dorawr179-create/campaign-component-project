import { spawnSync } from "node:child_process";
import {
  access,
  copyFile,
  readFile,
  rm,
} from "node:fs/promises";
import { resolve } from "node:path";

const expectedName = "spinWheel-game-component";
const expectedType = "component";
const expectedCapabilities = ["mount", "update", "unmount"];
const packageRoot = resolve(import.meta.dirname, "..");
const distDirectory = resolve(packageRoot, "dist");
const outputEntry = resolve(distDirectory, "index.js");
const sourceManifest = resolve(packageRoot, "manifest.json");
const outputManifest = resolve(distDirectory, "manifest.json");
const compiler = resolve(packageRoot, "node_modules", ".bin", "tsc");

function assertManifest(manifest) {
  if (
    typeof manifest !== "object"
    || manifest === null
    || Array.isArray(manifest)
  ) {
    throw new Error("manifest.json must contain a JSON object");
  }

  if (manifest.name !== expectedName) {
    throw new Error(`manifest name must be "${expectedName}"`);
  }

  if (manifest.type !== expectedType) {
    throw new Error(`manifest type must be "${expectedType}"`);
  }

  if (manifest.entry !== "index.js") {
    throw new Error('manifest entry must be "index.js"');
  }

  if (
    !Array.isArray(manifest.capabilities)
    || manifest.capabilities.length !== expectedCapabilities.length
    || !manifest.capabilities.every(
      (capability, index) => capability === expectedCapabilities[index],
    )
  ) {
    throw new Error(
      'manifest capabilities must be exactly ["mount","update","unmount"]',
    );
  }
}

async function build() {
  await rm(distDirectory, { recursive: true, force: true });

  const result = spawnSync(compiler, [], {
    cwd: packageRoot,
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`TypeScript compiler exited with status ${result.status}`);
  }

  await access(outputEntry);

  const manifest = JSON.parse(await readFile(sourceManifest, "utf8"));
  assertManifest(manifest);
  await copyFile(sourceManifest, outputManifest);
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
