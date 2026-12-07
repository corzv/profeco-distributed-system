import test from "node:test";
import { build } from "vite";
import { JSDOM } from "jsdom";
const dom = new JSDOM(
  '<!doctype html><html><body><div id="root"></div></body></html>',
  { url: "http://localhost:8000" },
);
for (const key of [
  "window",
  "document",
  "location",
  "navigator",
  "localStorage",
  "HTMLElement",
  "HTMLDialogElement",
  "Event",
  "MouseEvent",
  "FormData",
  "StorageEvent",
])
  Object.defineProperty(globalThis, key, {
    value: dom.window[key],
    configurable: true,
    writable: true,
  });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.matchMedia = () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
});
window.scrollTo = () => {};
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
await build({
  root: new URL("../", import.meta.url).pathname.replace(
    /^\/([A-Za-z]:)/,
    "$1",
  ),
  configFile: false,
  mode: "development",
  define: { "process.env.NODE_ENV": JSON.stringify("development") },
  logLevel: "silent",
  esbuild: { jsx: "automatic" },
  build: {
    ssr: new URL("./frontend-regression.tsx", import.meta.url).pathname.replace(
      /^\/([A-Za-z]:)/,
      "$1",
    ),
    outDir: "node_modules/.cache/profeco-ui-tests",
    emptyOutDir: false,
    rollupOptions: { output: { entryFileNames: "regression.mjs" } },
  },
});
process.env.NODE_ENV = "development";
const suite = await import(
  "../node_modules/.cache/profeco-ui-tests/regression.mjs"
);
for (const [name, run] of Object.entries(suite.cases)) await test(name, run);
dom.window.close();
