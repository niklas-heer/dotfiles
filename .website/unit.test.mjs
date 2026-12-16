import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import worker from "./worker.mjs";
const at = (path) => fileURLToPath(new URL(path, import.meta.url));

test("only fixed, empty, same-origin POSTs reach the private counters", async () => {
  const origin = "https://dotfiles.nheer.io";
  const calls = [];
  const limits = [];
  const env = {
    COUNTERS: { record: async (action) => calls.push(action) > 0 },
    EVENT_LIMIT: { limit: async ({ key }) => ({ success: limits.push(key) > 0 }) },
  };
  const send = async (action, headers = {}, options = {}) =>
    (
      await worker.fetch(
        new Request((options.origin ?? origin) + "/_events/" + action, {
          method: "POST",
          headers: { Origin: origin, "Sec-Fetch-Site": "same-origin", "X-Site-Event": "1", ...headers },
          ...options,
        }),
        env,
      )
    ).status;
  for (const headers of [
    { DNT: "1" },
    { "Sec-GPC": "1" },
    { Origin: "https://example.org" },
    { "Sec-Fetch-Site": "same-site" },
    { "User-Agent": "HeadlessChrome" },
    { "User-Agent": "Googlebot/2.1" },
    { "X-Site-Event": "0" },
  ])
    assert.equal(await send("view", headers), 204);
  assert.equal(await send("switch", {}, { body: "private text" }), 204);
  assert.equal(await send("view", {}, { origin: "https://dotfiles.example.workers.dev" }), 204);
  assert.equal(await send("view?task=test"), 404);
  for (const action of ["other", "edit/1", "", "constructor"]) assert.equal(await send(action), 404);
  assert.equal(await send("view", {}, { method: "GET" }), 405);
  assert.deepEqual([calls, limits], [[], []]);
  const actions = ["view", "switch", "explore", "decision", "docs", "copy", "github"];
  for (const action of actions) assert.equal(await send(action), 204);
  assert.deepEqual([calls, limits], [actions, actions]);
  env.EVENT_LIMIT.limit = async () => ({ success: false });
  assert.equal(await send("view"), 204);
  assert.deepEqual(calls, actions);
  env.EVENT_LIMIT.limit = async () => {
    throw Error("unavailable");
  };
  assert.equal(await send("view"), 503);
});

test("the production configuration needs a Worker name and keeps it out of Git", () => {
  const file = at(".wrangler/production.json");
  const kept = existsSync(file) ? readFileSync(file) : null;
  const configure = (name) => spawnSync(process.execPath, [at("config.mjs")], { env: { ...process.env, COUNTER_SERVICE: name } }).status;
  try {
    assert.notEqual(configure(""), 0);
    assert.notEqual(configure("https://example.org"), 0);
    assert.equal(configure("example-counters"), 0);
    const config = JSON.parse(readFileSync(file, "utf8"));
    assert.deepEqual(config.services, [{ binding: "COUNTERS", service: "example-counters", entrypoint: "DotfilesMetrics" }]);
    assert.equal(config.name, "dotfiles");
    assert.equal(config.main, "../worker.mjs");
    assert.equal(config.assets.directory, "../dist");
    assert.deepEqual(config.ratelimits, [{ name: "EVENT_LIMIT", namespace_id: "16122092", simple: { limit: 120, period: 60 } }]);
    assert.deepEqual([config.workers_dev, config.preview_urls], [false, false]);
    assert.deepEqual(config.routes, [{ pattern: "dotfiles.nheer.io", custom_domain: true }]);
    assert.equal(spawnSync("git", ["check-ignore", "-q", file], { cwd: at("..") }).status, 0);
  } finally {
    if (kept) writeFileSync(file, kept, { mode: 0o600 });
    else rmSync(file, { force: true });
  }
});

test("each snippet and decision matches the pinned public revision", async () => {
  const { snapshot, examples } = await import("./public/examples.js");
  const source = file => {
    const result = spawnSync("git", ["show", snapshot + ":" + file], { cwd: at(".."), encoding: "utf8" });
    assert.equal(result.status, 0, "Missing " + file + " at " + snapshot);
    return result.stdout;
  };
  const allowed = ["dot_config/ghostty/config.tmpl", "dot_config/zdeck/config.toml.tmpl", "dot_zshrc.tmpl", "Brewfile", "Omarchyfile"];
  for (const files of Object.values(examples)) {
    for (const item of Object.values(files)) {
      assert.ok(allowed.includes(item.file));
      const lines = source(item.file).split("\n").map(line => line.split("#")[0].trim());
      for (const line of item.lines) assert.ok(lines.includes(line), item.file + " changed");
      assert.match(item.record, /^\d{4}-\d{2}-\d{2}_\d+_[a-z0-9-]+\.md$/);
      assert.match(source("decisions/" + item.record), /^status = "accepted"$/m);
    }
  }
});

test("only fixed site files ship", async () => {
  const { readdirSync } = await import("node:fs");
  assert.deepEqual(readdirSync(at("dist")).sort(), [
    "404.html", "_headers", "demo.js", "examples.js", "icon.svg", "index.html",
    "macos.svg", "omarchy.svg", "robots.txt", "style.css",
  ]);
});
