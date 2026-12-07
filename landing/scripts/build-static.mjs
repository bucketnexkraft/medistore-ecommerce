import { spawn } from "node:child_process";

const child = spawn(
  process.execPath,
  ["scripts/run-build.mjs"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_EXPORT: "true",
    },
  },
);

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
