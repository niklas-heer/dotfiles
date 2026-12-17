const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

const origin = "https://dotfiles.nheer.io";
const live = process.argv.includes("--live");
const policy = fs.readFileSync(path.join(__dirname, "public/_headers"), "utf8")
  .match(/Content-Security-Policy: (.*)/)[1];
const errors = [];

async function open(browser, options, mode) {
  const page = await browser.newPage({ reducedMotion: "reduce", ...options });
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.origin !== origin || url.pathname.startsWith("/_events/")) errors.push(url.pathname);
  });
  if (live) {
    await page.route("**/_events/**", route => route.abort());
  } else {
    // All non-static requests are errors, including any real counter calls.
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || url.pathname.startsWith("/_events/")) return route.abort();
      const file = path.join(__dirname, "dist", url.pathname === "/" ? "index.html" : url.pathname);
      return route.fulfill({ path: file, headers: { "content-security-policy": policy } });
    });
  }
  if (mode) await page.addInitScript((mode) => {
    Object.defineProperties(navigator, {
      webdriver: { value: mode === "automated" },
      doNotTrack: { value: mode === "dnt" ? "1" : "0" },
      globalPrivacyControl: { value: mode === "gpc" },
    });
    if (mode === "hidden") Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    window.sent = [];
    window.fetch = (url, init) => {
      window.sent.push([url, init]);
      return Promise.reject(Error("Offline"));
    };
    document.addEventListener("click", (e) => { if (e.target.closest("a")) e.preventDefault(); });
  }, mode);
  const response = await page.goto(origin + "/#demo");
  assert.equal(response.status(), 200);
  assert.equal(response.headers()["content-security-policy"], policy);
  if (live) {
    assert.equal(response.headers()["referrer-policy"], "no-referrer");
    assert.equal(response.headers()["x-frame-options"], undefined);
    assert.equal(response.headers()["set-cookie"], undefined);
  }
  await page.waitForSelector("#snippet");
  return page;
}

async function accessibility(page) {
  await page.evaluate(fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"));
  const issues = await page.evaluate(async () =>
    (await window.axe.run()).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]));
  assert.deepEqual(issues, []);
}

async function privacy(browser) {
  for (const mode of ["normal", "automated", "dnt", "gpc", "hidden"]) {
    const page = await open(browser, {}, mode);
    if (mode === "hidden") {
      assert.deepEqual(await page.evaluate(() => window.sent), []);
      await page.evaluate(() => {
        delete document.visibilityState;
        document.dispatchEvent(new Event("visibilitychange"));
      });
    }
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard",
      { value: { writeText: async (value) => { window.copiedCommand = value; } } }));
    await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw Error("blocked"); }; });
    await page.click("#copy");
    assert.equal(await page.evaluate(() => getSelection().toString()), await page.textContent("#snippet"));
    const enabled = ["normal", "hidden"].includes(mode);
    assert.deepEqual(await page.evaluate(() => window.sent.map(([url]) => url)), enabled ? ["/_events/view"] : []);
    await page.evaluate(() => { navigator.clipboard.writeText = async value => { window.copiedCommand = value; }; });
    for (const [os, file] of [["omarchy", "shell"], ["macos", "packages"]]) {
      await page.click("[data-os=" + os + "]");
      await page.click("[data-file=" + file + "]");
      await page.click("summary");
      await page.waitForSelector("#record");
      await page.click("summary");
      await page.click("#copy");
      assert.equal(await page.evaluate(() => window.copiedCommand), await page.textContent("#snippet"));
      await page.click("#source");
      await page.click("[data-event=github]");
    }
    const names = enabled ? ["view", "switch", "explore", "decision", "copy", "docs", "github"] : [];
    assert.deepEqual(await page.evaluate(() => window.sent), names.map(name => ["/_events/" + name, {
      method: "POST", headers: { "X-Site-Event": "1" }, keepalive: true,
      credentials: "omit", referrerPolicy: "no-referrer", redirect: "error",
    }]));
    await page.close();
  }
}

async function desktop(browser) {
  const page = await open(browser, { viewport: { width: 1440, height: 980 } });
  assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"), origin + "/");
  for (const href of ["https://nheer.io/?v=1", "https://github.com/niklas-heer/dotfiles",
    "https://github.com/niklas-heer/dotfiles#setup",
    "https://github.com/niklas-heer/dotfiles/tree/main/decisions"])
    assert.ok(await page.locator('a[href="' + href + '"]').count(), href);
  assert.match(await page.textContent("#snippet"), /theme = tokyonight/);
  await accessibility(page);
  // WebKit on macOS uses Option-Tab to include buttons in keyboard navigation.
  const next = browser.browserType() === webkit ? "Alt+Tab" : "Tab";
  await page.focus("[data-os=macos]");
  await page.keyboard.press(next);
  await page.keyboard.press("Space");
  assert.match(await page.textContent("#snippet"), /font-size = 12.5/);
  await page.keyboard.press(next);
  await page.keyboard.press(next);
  await page.keyboard.press("Enter");
  assert.match(await page.textContent("#snippet"), /theme = "auto"/);
  for (let i = 0; i < 5; i++) await page.keyboard.press(next);
  await page.keyboard.press("Enter");
  await page.waitForSelector("#record");
  assert.match(await page.getAttribute("#record", "href"), /adopt-zdeck-for-inline-zsh-ide-on-omarchy.md$/);
  await page.click("[data-os=macos]");
  assert.match(await page.textContent("#snippet"), /theme = "tokyo-night"/);
  assert.match(await page.getAttribute("#record", "href"), /adopt-zdeck-for-inline-zsh-ide-on-macos.md$/);
  await accessibility(page);
  if (!live) {
    for (const width of [320, 360, 390, 490, 491, 640, 760, 761, 930, 931, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 940 });
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => {
        const issues = [];
        for (const os of document.querySelectorAll("[data-os]")) {
          os.click();
          for (const file of document.querySelectorAll("[data-file]")) {
            file.click();
            for (const el of document.querySelectorAll("body, header, .switch, .intro, .desktop, .files, button, .window, pre, .notes, footer")) {
              if (el.scrollWidth > el.clientWidth + 1) issues.push([os.dataset.os, file.dataset.file, el.className || el.nodeName]);
            }
          }
        }
        return issues;
      });
      assert.deepEqual(overflow, [], width + " " + overflow);
    }
  } else {
    assert.equal((await page.request.get(origin + "/unknown-page/")).status(), 404);
  }
  assert.deepEqual(await page.context().cookies(), []);
  await page.close();
}

async function touch(browser) {
  const page = await open(browser, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.tap("[data-file=packages]");
  assert.equal(await page.innerText("#path"), "Brewfile");
  await page.tap("[data-os=omarchy]");
  assert.equal(await page.innerText("#path"), "Omarchyfile");
  assert.match(await page.textContent("#snippet"), /^pkg zdeck/);
  await page.tap("summary");
  await page.waitForSelector("#record");
  assert.match(await page.getAttribute("#source", "href"), /\/Omarchyfile$/);
  await accessibility(page);
  await page.tap("[data-file=repos]");
  const aliases = await page.textContent("#snippet");
  assert.match(aliases, /alias repo='repot cd'/);
  await page.tap("[data-os=macos]");
  assert.equal(await page.textContent("#snippet"), aliases);
  await page.reload();
  await page.waitForSelector("#snippet");
  assert.equal(await page.innerText("#path"), "ghostty/config");
  await page.close();
}

(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      await desktop(browser);
      if (engine === chromium && !live) await privacy(browser);
      await touch(browser);
    } finally { await browser.close(); }
    assert.deepEqual(errors, []);
    console.log(engine.name(), live ? "live" : "local", "passed");
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
