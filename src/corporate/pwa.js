import { locales, languages } from "./content.js";
const language = languages.find((l) => l.tag === document.documentElement.lang) || languages[0];
const ui = locales[language.code].ui;
const installButton = document.querySelector(".install-button");
const status = document.querySelector(".app-status");
const updateButton = status.querySelector("button");
const dialog = document.querySelector(".install-dialog");
const standalone = matchMedia("(display-mode: standalone)");
const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let deferredInstall;
let waitingWorker;
let applyingUpdate = false;
let offlineUnavailable = false;

function refreshStatus() {
  const message = !navigator.onLine ? ui.offline : waitingWorker ? ui.update : offlineUnavailable ? ui.pwaUnavailable : "";
  status.hidden = !message;
  status.querySelector("span").textContent = message;
  updateButton.hidden = !waitingWorker || !navigator.onLine;
}
function refreshInstall() {
  installButton.hidden = standalone.matches || navigator.standalone === true;
}
window.addEventListener("online", refreshStatus);
window.addEventListener("offline", refreshStatus);
standalone.addEventListener("change", refreshInstall);
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstall = event;
  refreshInstall();
});
window.addEventListener("appinstalled", () => {
  deferredInstall = null;
  installButton.hidden = true;
  if (dialog.open) dialog.close();
});
installButton.addEventListener("click", async () => {
  if (deferredInstall) {
    const prompt = deferredInstall;
    deferredInstall = null;
    try { await prompt.prompt(); await prompt.userChoice; } catch { /* A later click can show browser instructions. */ }
  } else {
    dialog.querySelector(".install-instructions").textContent = ios ? ui.installIOS : ui.installBrowser;
    dialog.showModal();
  }
});
dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
updateButton.addEventListener("click", () => {
  if (!waitingWorker) return;
  applyingUpdate = true;
  updateButton.disabled = true;
  waitingWorker.postMessage({ type: "ACTIVATE_UPDATE" });
});

// Use the remembered locale for an installed-app launch. Ordinary language URLs
// stay explicit, shareable and readable without JavaScript.
if (location.pathname === "/" && new URLSearchParams(location.search).get("source") === "pwa") {
  try {
    const preferred = languages.find((l) => l.code === localStorage.getItem("aipass:language"));
    if (preferred && preferred.code !== "vi") location.replace(`${preferred.path}${location.search}${location.hash}`);
  } catch { /* Storage is optional. */ }
}

async function register() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  refreshInstall();
  refreshStatus();
  try {
    const registration = await navigator.serviceWorker.register("/corporate-sw.js", { scope: "/", updateViaCache: "none" });
    function considerUpdate() {
      const worker = registration.waiting;
      if (!worker) return;
      const controller = navigator.serviceWorker.controller;
      // Move the historical root pilot to the corporate shell. The product keeps
      // its own /aipassport/ worker and existing origin-scoped draft data.
      if (controller && new URL(controller.scriptURL).pathname === "/sw.js") {
        worker.postMessage({ type: "ACTIVATE_UPDATE" });
      } else if (controller) {
        waitingWorker = worker;
        refreshStatus();
      }
    }
    considerUpdate();
    registration.addEventListener("updatefound", () => {
      const installing = registration.installing;
      installing?.addEventListener("statechange", () => {
        if (installing.state === "installed") considerUpdate();
        if (installing.state === "redundant" && !registration.active) {
          offlineUnavailable = true;
          refreshStatus();
        }
      });
    });
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (applyingUpdate) location.reload();
    });
    // Checking on return lets a long-lived installed app find a new release.
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && navigator.onLine) registration.update().catch(() => {});
    });
  } catch {
    offlineUnavailable = true;
    refreshStatus();
  }
}
if (document.readyState === "complete") register();
else window.addEventListener("load", register, { once: true });
