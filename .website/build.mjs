import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { wallpaper } from "./wallpaper.mjs";

const dist = new URL("dist/", import.meta.url);
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const name of ["index.html", "404.html", "robots.txt", "_headers", "style.css", "icon.svg", "demo.js", "examples.js"]) {
  copyFileSync(new URL("public/" + name, import.meta.url), new URL(name, dist));
}
for (const os of ["macos", "omarchy"])
  writeFileSync(new URL(os + ".svg", dist), wallpaper(os === "omarchy"));
