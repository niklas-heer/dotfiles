import { execFileSync } from "node:child_process";
import "./build.mjs";
import "./config.mjs";

const flags = process.argv.slice(2);
if (flags.some((arg) => arg !== "--dry-run")) throw Error("Expected only --dry-run");
execFileSync("npx", [
  "--yes", "wrangler@4.173.1", "deploy", "--config", ".wrangler/production.json", ...flags,
], { cwd: new URL(".", import.meta.url), stdio: "inherit" });
