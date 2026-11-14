// Parity for the static port: plain browser (no frozen clock needed: the port has no runtime animations),
// scrolled to the original's recorded positions, compared with the remake's recorded screens and noise masks.
import fs from "node:fs";
import { chromium } from "/Users/saintxxx/.remake/node_modules/playwright/index.mjs";
import { decode, pngToMask, compare, diffImage, strip } from "/Users/saintxxx/.remake/engine/lib/diff.mjs";
const proj = "/Users/saintxxx/remakes/spartanai-framer-website";
const cfg = JSON.parse(fs.readFileSync(proj + "/remake/remake.json", "utf8"));
const [url, vpName = "desktop", onlyArg] = process.argv.slice(2);
const vp = cfg.viewports[vpName];
const dir = `${proj}/remake/original/home/${vpName}`;
const meta = JSON.parse(fs.readFileSync(`${dir}/meta.json`, "utf8"));
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: "load", timeout: 120000 });
// Next's dev server can reload the page once right after the first load; wait until it stays put.
for (let i = 0; i < 3; i++) { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1500); }
// load every lazy image and hold videos on their first frame, as the remake's scorer does
await page.evaluate(() => { document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = "eager")); document.querySelectorAll("video").forEach((v) => { v.pause(); v.currentTime = 0; }); });
await page.waitForLoadState("networkidle").catch(() => {});
await page.evaluate(() => document.fonts.ready);
const h = await page.evaluate(() => document.documentElement.scrollHeight);
console.log(`height ${h} vs original ${meta.height}`);
const only = onlyArg ? new Set(onlyArg.split(",").map(Number)) : null;
const scores = [];
for (let i = 0; i < meta.targets.length; i++) {
  if (only && !only.has(i + 1)) continue;
  await page.evaluate((y) => window.scrollTo(0, y), meta.targets[i]);
  await page.waitForTimeout(250);
  const n = String(i).padStart(2, "0");
  const A = decode(fs.readFileSync(`${dir}/${n}.png`));
  const B = decode(await page.screenshot({ animations: "disabled", caret: "hide" }));
  const mask = pngToMask(fs.readFileSync(`${dir}/${n}.noise.png`));
  const c = compare(A, B, mask);
  fs.writeFileSync(`${process.env.TMPDIR}/port/parity-${vpName}-${n}.png`, strip(A, B, diffImage(B, c.diff, mask)));
  scores.push(`${i + 1}:${c.score.toFixed(1)}`);
}
console.log(`${vpName}: ${scores.join("  ")}`);
await b.close();
