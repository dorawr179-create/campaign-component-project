import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

const repoRoot = resolve(import.meta.dirname, "..");

function run(cwd, args) {
  const result = spawnSync("npm", args, { cwd, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`npm ${args.join(" ")} failed in ${cwd}`);
  }
}

run(resolve(repoRoot, "sdk"), ["run", "build"]);
const componentsDir = resolve(repoRoot, "components");
for (const name of readdirSync(componentsDir)) {
  run(resolve(componentsDir, name), ["run", "build"]);
}
console.log("all components built");
