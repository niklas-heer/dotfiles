# Dotfiles website

[Try the desktop](https://dotfiles.nheer.io/#demo) to compare public settings on macOS and Omarchy Linux. Choose Terminal, Shell, Packages or Repos. Open **Why this setup?** for a summary and a link to the original decision.

## Publishable files

Chezmoi skips the hidden `.website` directory. The build copies only the files named in `build.mjs` and draws the two wallpapers. It never renders templates, reads machine settings or runs the snippets.

The excerpts in `public/examples.js` come from a pinned public Git revision. I removed comments, normalized indentation and grouped related lines. They show selected settings, so read the source before using them. To refresh them, verify the revision on public GitHub, review the lines and decision summaries, then update the snapshot and examples together. The tests compare the excerpts and decision links to that commit in local Git history.

## Check the site

Run these commands from the repository root with Node 24 or newer. Install browser binaries only if missing.

```sh
npm install --prefix .website --no-save --package-lock=false playwright@1.63.0 axe-core@4.10.3
.website/node_modules/.bin/playwright install chromium webkit
node .website/build.mjs
node --test .website/unit.test.mjs
node .website/browser.test.cjs
COUNTER_SERVICE=sample-counters node .website/deploy.mjs --dry-run
```

The browser tests serve the built files inside Playwright and intercept count requests. Run `chezmoi managed` to check that neither `.website` nor the root README appears among managed targets.

## Deploy

Deploy the private counter Worker with the `DotfilesMetrics` entrypoint first. Set `COUNTER_SERVICE` to its Worker name. The deploy script rebuilds the assets and writes the binding to the ignored `.website/.wrangler/production.json`.

```sh
node .website/deploy.mjs
node .website/browser.test.cjs --live
```

The live test checks the custom domain, desktop interactions, response headers and a missing page. It blocks count requests. To roll back, restore the previous version of the `dotfiles` Worker in Cloudflare.

## Daily totals

The browser sends an empty same-origin POST at most once per action per page load. A visible page counts as `view`. Changing desktops counts as `switch`, changing files as `explore` and opening the explanation as `decision`. Only a successful copy counts as `copy`. Links to sources and documentation count as `docs`, while the repository link counts as `github`.

The page respects Do Not Track and Global Privacy Control and skips browser automation. Only the action name reaches the private counter. No clipboard contents, file names or selected operating system travel with it.
