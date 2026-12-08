import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const [, , versionArg = "concept4", modeArg = "dev", portArg] = process.argv;
const version = versionArg === "concept2" ? "concept2" : "concept4";
const mode = modeArg === "build" ? "build" : modeArg === "start" ? "start" : "dev";
const port = portArg || (version === "concept2" ? "3001" : "3005");

const args = mode === "build" ? [mode] : [mode, "-p", port];

const child = spawn(process.execPath, [nextBin, ...args], {
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_PUBLIC_SITE_VERSION: version,
  },
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
