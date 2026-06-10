// Resolves the externalized "react-native" import to react-native-web for tests.
import { register } from "node:module";
register("./rn-loader.mjs", import.meta.url);
