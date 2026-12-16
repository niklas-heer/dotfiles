import { examples, repo, snapshot } from "./examples.js";

const sent = new Set();
function count(action) {
  if (
    location.origin !== "https://dotfiles.nheer.io" ||
    navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === "1" ||
    document.visibilityState !== "visible" || sent.has(action)
  ) return;
  sent.add(action);
  fetch("/_events/" + action, {
    method: "POST", headers: { "X-Site-Event": "1" }, keepalive: true,
    credentials: "omit", referrerPolicy: "no-referrer", redirect: "error",
  }).catch(() => {});
}

const $ = (selector) => document.querySelector(selector);
const desktop = $(".desktop");
const copy = $("#copy");
const details = $("details");
let system = "macos";
let file = "terminal";
let revision = 0;
const source = repo + "/blob/" + snapshot + "/";

function render() {
  revision++;
  const current = examples[system][file];
  desktop.dataset.system = system;
  for (const button of document.querySelectorAll("[data-os]"))
    button.setAttribute("aria-pressed", button.dataset.os === system);
  for (const button of document.querySelectorAll("[data-file]"))
    button.setAttribute("aria-pressed", button.dataset.file === file);

  $("#path").textContent = current.path;
  $("#title").textContent = current.title;
  $("#description").textContent = current.description;
  $("#snippet").textContent = current.lines.join("\n");
  $("#why").textContent = current.why;
  $("#source").href = source + current.file;
  $("#record").href = source + "decisions/" + current.record;
  copy.textContent = "Copy snippet";
  $("#feedback").textContent = "";
  desktop.hidden = false;
}

for (const button of document.querySelectorAll("[data-os]"))
  button.addEventListener("click", () => {
    if (system === button.dataset.os) return;
    system = button.dataset.os;
    render();
    count("switch");
  });
for (const button of document.querySelectorAll("[data-file]"))
  button.addEventListener("click", () => {
    if (file === button.dataset.file) return;
    file = button.dataset.file;
    render();
    count("explore");
  });

copy.addEventListener("click", async () => {
  const atClick = revision;
  try {
    await navigator.clipboard.writeText($("#snippet").textContent);
    count("copy");
    if (revision !== atClick) return;
    copy.textContent = "Copied!";
    $("#feedback").textContent = "Snippet copied";
  } catch {
    if (revision !== atClick) return;
    window.getSelection().selectAllChildren($("#snippet"));
    copy.textContent = "Copy manually";
    $("#feedback").textContent = "Clipboard unavailable. Copy the selected text manually.";
  }
});
details.addEventListener("toggle", () => {
  if (details.open) count("decision");
});
for (const link of document.querySelectorAll("[data-event]"))
  link.addEventListener("click", () => count(link.dataset.event));
render();
count("view");
document.addEventListener("visibilitychange", () => count("view"));
