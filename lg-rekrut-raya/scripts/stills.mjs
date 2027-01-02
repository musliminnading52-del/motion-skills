// node scripts/stills.mjs <composition> <out dir> <second> [second ...]   Renders single frames for checking. BROWSER as in build.sh.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
const [id, out, ...at] = process.argv.slice(2), browserExecutable = process.env.BROWSER || null;
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const browser = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, browserExecutable });
const todo = [...at];
await Promise.all([0, 1, 2].map(async () => { for (let t; (t = todo.shift()) !== undefined; ) await renderStill({ serveUrl, composition, puppeteerInstance: browser, browserExecutable, frame: Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps)), output: `${out}/${String(t).padStart(5, "0")}.png`, overwrite: true }); }));
await browser.close({ silent: true });
