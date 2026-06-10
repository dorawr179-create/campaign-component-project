import { resolve } from "node:path";
import { buildComponent } from "@campaign-components/build";

buildComponent(resolve(import.meta.dirname, "..")).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
