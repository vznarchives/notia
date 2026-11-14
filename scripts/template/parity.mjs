// Screenshot a URL under the engine's frozen clock and compare it with the remake's recorded original screens.
import fs from "node:fs";
import { launch } from "/Users/saintxxx/.remake/engine/lib/browser.mjs";
import { openFrozen, advance, frame, wheelBy } from "/Users/saintxxx/.remake/engine/lib/freeze.mjs";
import { decode, pngToMask, compare, diffImage, strip } from "/Users/saintxxx/.remake/engine/lib/diff.mjs";
const proj = "/Users/saintxxx/remakes/spartanai-framer-website";
const cfg = JSON.parse(fs.readFileSync(proj + "/remake/remake.json", "utf8"));
const [url, screens = "1", vpName = "desktop"] = process.argv.slice(2);
const vp = cfg.viewports[vpName];
const dir = `${proj}/remake/original/home/${vpName}`;
const meta = JSON.parse(fs.readFileSync(`${dir}/meta.json`, "utf8"));
const b = await launch();
const { page, net, errors } = await openFrozen(b, url, vp, cfg, {});
const bad = []; page.on("response", (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url().slice(0, 120)}`); });
await advance(page, net, cfg.settleMs);
let at = 0;
for (let i = 0; i < Number(screens); i++) {
  const target = meta.targets[i];
  if (target !== at) { await wheelBy(page, net, target - at); at = target; await advance(page, net, cfg.scrollSettleMs); }
  const n = String(i).padStart(2, "0");
  const A = decode(fs.readFileSync(`${dir}/${n}.png`));
  const B = decode(await frame(page));
  const c = compare(A, B, pngToMask(fs.readFileSync(`${dir}/${n}.noise.png`)));
  fs.writeFileSync(`${process.env.TMPDIR}/port/parity-${vpName}-${n}.png`, strip(A, B, diffImage(B, c.diff, pngToMask(fs.readFileSync(`${dir}/${n}.noise.png`)))));
  console.log(`${vpName} screen ${i + 1}: ${c.score.toFixed(2)}%`);
}
if (bad.length) console.log("failed requests:", [...new Set(bad)].slice(0, 10));
if (errors.length) console.log("page errors:", errors.slice(0, 3));
await b.close();
