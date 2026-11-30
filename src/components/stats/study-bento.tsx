/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-unused-expressions */
// @ts-nocheck
"use client";
/**
 * Study Bento — Notia's stats dashboard.
 *
 * Adapted from "Finance Bento" by Roman Vasnev (https://vasnev.art, via 21st.dev).
 * Licence not stated by the author; check before any commercial use.
 * Same card system, dot-matrix numbers, tick gauges, stream / wave / capsule
 * charts — re-pointed at real study data (see src/server/stats.ts) and
 * recoloured to Notia's calm palette. Drawn with plain DOM + SVG in an effect,
 * so this file is checked as JavaScript like the original.
 */
import * as React from "react";
import { useRouter } from "next/navigation";
import type { StudyStats } from "@/server/stats";

export const BENTO_CSS = `.fpb{font-family:var(--font-sans),ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;color:#fff;width:100%}
.fpb *{box-sizing:border-box}
.fpb{--acc:#D7EC8B;--t1:#fff;--t2:rgba(255,255,255,.58);--t3:rgba(255,255,255,.4);--hair:rgba(255,255,255,.14);--ease:cubic-bezier(.32,.72,0,1)}
.fpb{position:relative;isolation:isolate;--tick-off:rgba(255,255,255,.28);--tick-on:var(--acc);--line:rgba(255,255,255,.08);--tile:rgba(255,255,255,.1)}
.fpb .orbs{position:absolute;inset:-24px 0;z-index:-1;pointer-events:none}
.fpb .orbs i{position:absolute;border-radius:50%;filter:blur(70px);opacity:.45}
.fpb .orbs i:nth-child(1){width:46%;height:60%;left:-6%;top:-8%;background:#6f8f6a}
.fpb .orbs i:nth-child(2){width:40%;height:55%;right:-4%;top:10%;background:#c9b07a}
.fpb .orbs i:nth-child(3){width:44%;height:50%;left:30%;bottom:-12%;background:#4f6e55}
/* Academia green liquid glass: deep forest tint, frosted, with a specular top edge. */
.fpb .fpb-c{position:relative;padding:22px;color:var(--t1);border-radius:30px;
  background:linear-gradient(140deg,rgba(46,78,58,.82) 0%,rgba(28,52,38,.72) 46%,rgba(38,66,48,.8) 100%);
  -webkit-backdrop-filter:blur(26px) saturate(1.5);backdrop-filter:blur(26px) saturate(1.5);
  border:1px solid rgba(214,232,206,.22);
  box-shadow:inset 0 1px 0 rgba(236,248,228,.35),inset 0 -1px 0 rgba(0,0,0,.2),inset 0 0 0 1px rgba(255,255,255,.04),0 28px 70px -28px rgba(12,30,18,.55)}
.fpb .fpb-c::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:radial-gradient(110% 60% at 10% 0%,rgba(220,240,210,.22),transparent 50%),radial-gradient(70% 45% at 100% 100%,rgba(201,176,122,.14),transparent 60%)}
.fpb .glass{background:rgba(236,248,228,.08);border:1px solid rgba(236,248,228,.16)}
.fpb .seg{background:rgba(236,248,228,.1);border-color:rgba(236,248,228,.16)}
html.dark .fpb .fpb-c{background:linear-gradient(140deg,rgba(34,58,43,.78) 0%,rgba(18,36,26,.7) 46%,rgba(28,50,37,.76) 100%)}
html.dark .fpb .orbs i{opacity:.28}
/* Focus Override / reduced decoration: drop the ambient glows, keep a plain frosted panel. */
html[data-focus-override="true"] .fpb .orbs,html[data-textures="false"][data-mode="immersive"] .fpb .orbs{display:none}
html[data-focus-override="true"] .fpb .fpb-c::before{display:none}
.fpb .top{display:flex;align-items:center;gap:14px;min-height:44px;margin-bottom:16px}
.fpb .top h2{margin:0;font-size:26px;font-weight:500;letter-spacing:-.035em;flex:1;font-family:var(--font-sans)}
.fpb .top h2 span{font-weight:400;color:var(--t3);font-size:14px;letter-spacing:-.01em;margin-left:12px}
.fpb .seg{display:flex;padding:3px;gap:2px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12)}
.fpb .seg button{border:0;height:28px;min-width:44px;padding:0 12px;border-radius:11px;background:transparent;color:var(--t2);font:600 12.5px var(--font-sans),sans-serif;cursor:pointer;transition:background .25s,color .25s}
.fpb .seg button[aria-pressed="true"]{background:#fff;color:#0b0b0c}
.fpb .seg button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.fpb .grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px}
.fpb .h1{height:376px}
.fpb .h2{height:176px}
.fpb .h3{height:330px}
.fpb #nw{grid-column:span 8}
.fpb #alloc{grid-column:span 4}
.fpb .kpi{grid-column:span 3}
.fpb #flow{grid-column:span 5}
.fpb #crypto{grid-column:span 4}
.fpb #stocks{grid-column:span 3}
@media (max-width:1199px){.fpb #nw{grid-column:span 12}
.fpb #alloc{grid-column:span 6;grid-row:span 2;height:auto;min-height:376px}
.fpb .kpi{grid-column:span 6}
.fpb #flow{grid-column:span 12}
.fpb #crypto,.fpb #stocks{grid-column:span 6}}
@media (max-width:767px){.fpb .fpb-c{padding:14px;border-radius:24px}
.fpb .top{flex-wrap:wrap;gap:12px}
.fpb .top h2{font-size:22px}
.fpb .top h2 span{display:block;margin:4px 0 0}
.fpb #nw{height:400px}
.fpb #nw .legend{flex:1 0 100%;order:3;margin-top:8px;flex-wrap:wrap}
.fpb #nw .hrow{flex-wrap:wrap}
.fpb #alloc{grid-column:span 12;grid-row:auto;height:376px}
.fpb .kpi{grid-column:span 6}
.fpb #crypto,.fpb #stocks{grid-column:span 12}
.fpb .grid{gap:10px}}
@media (max-width:560px){.fpb .kpi{grid-column:span 12}}
.fpb .card{position:relative;border-radius:26px;overflow:hidden;opacity:0;transform:translateY(14px) scale(.985);transition:opacity .7s ease,transform .9s var(--ease)}
.fpb .in .card{opacity:1;transform:none}
.fpb .card .rim{position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 0 0 1px rgba(255,255,255,.06);pointer-events:none;z-index:9}
.fpb .g{position:absolute;inset:0}
.fpb .core{position:absolute;left:10%;right:10%;top:16%;bottom:-6%;border-radius:90px;filter:blur(60px)}
.fpb .glass{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(20px)}
.fpb .glass .rim{display:none}
.fpb .in-c{position:absolute;inset:0;padding:22px 24px;z-index:2}
.fpb .ttl{font-size:18px;font-weight:500;letter-spacing:-.02em;display:flex;align-items:center;gap:8px}
.fpb .cap{font:500 11px var(--font-mono),monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t2)}
.fpb .solid .cap{color:rgba(0,0,0,.55)}
.fpb .big{font-size:40px;font-weight:300;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums}
.fpb .delta{font:600 12.5px var(--font-mono),monospace;color:var(--acc);letter-spacing:-.02em}
.fpb .muted{font-size:12.5px;color:var(--t3);font-weight:400;letter-spacing:-.01em}
.fpb .chip{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:11px;background:rgba(0,0,0,.85);color:#fff;font:600 11px var(--font-mono),monospace;letter-spacing:-.02em}
.fpb .legend{display:flex;gap:16px;font-size:12px;font-weight:500;color:var(--t2)}
.fpb .legend span{display:inline-flex;align-items:center;gap:6px}
.fpb .legend i{width:8px;height:8px;border-radius:50%}
.fpb .row{display:flex;align-items:center;gap:12px}
.fpb .mono{font-family:var(--font-mono),monospace;font-variant-numeric:tabular-nums}
.fpb .dots circle{transition:opacity .26s,transform .26s;transform-box:fill-box;transform-origin:center}
.fpb .tip{position:fixed;z-index:80;pointer-events:none;background:rgba(14,14,16,.92);color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:9px 11px;font-size:12px;
    backdrop-filter:blur(16px);box-shadow:0 12px 30px -10px rgba(0,0,0,.6);opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s;white-space:nowrap;min-width:150px}
.fpb .tip.on{opacity:1;transform:none}
.fpb .tip .t{color:var(--t2);margin-bottom:5px;font-weight:500}
.fpb .tip .r{display:flex;justify-content:space-between;gap:14px;align-items:center;line-height:19px}
.fpb .tip .r span{display:inline-flex;align-items:center;gap:6px;color:var(--t2)}
.fpb .tip i{width:7px;height:7px;border-radius:50%}
.fpb .tip b{font:500 12px var(--font-mono),monospace}
.fpb .empty{position:absolute;left:24px;right:24px;bottom:22px;font-size:12px;color:var(--t3)}
html[data-reduced-motion="true"] .fpb .card{transition:none}
@media (prefers-reduced-motion: reduce){.fpb .card{transition:none}}
.fpb{font-family:var(--font-readable),sans-serif;--acc:#596b3e;--t1:#2d3529;--t2:#56654b;--t3:#6a785f;--hair:#dce4d4;--tick-off:#dfe6d6;--line:#e4eadc;--tile:#f0f4e9;color:var(--t1)}
.fpb .orbs,.fpb .core,.fpb .g,.fpb .rim,.fpb .fpb-c::before{display:none}
.fpb .fpb-c,html.dark .fpb .fpb-c{background:#fff;border:1px solid #dce4d4;border-radius:14px;box-shadow:none;backdrop-filter:none}
.fpb .card,.fpb .glass{background:#fff;border:1px solid #dce4d4;border-radius:12px;backdrop-filter:none}
.fpb .seg{background:#f0f4e9;border-color:#dce4d4;border-radius:9px}
.fpb .seg button{font-family:var(--font-readable),sans-serif;border-radius:6px}
.fpb .seg button[aria-pressed="true"]{background:#596b3e;color:#fff}
.fpb .chip{background:#edf2e5;color:#435b31}
.fpb .top h2{font-family:var(--font-readable),sans-serif;font-size:23px;font-weight:600}
.fpb .cap,.fpb .mono{font-family:var(--font-readable),sans-serif;letter-spacing:0;text-transform:none}
.fpb .tip{background:#fff;color:#2d3529;border:1px solid #cbd6bf;box-shadow:0 6px 20px #263a1920}
.fpb .tip .t,.fpb .tip .r span{color:#56654b}
`;

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const markup = (o) => `<div class="orbs" aria-hidden="true"><i></i><i></i><i></i></div><div class="fpb-c">
      <div class="top">
        <h2>${esc(o.title)}<span>${esc(o.subtitle)}</span></h2>
        <div class="seg" id="period" role="group" aria-label="Period"></div>
      </div>
      <div class="grid" id="grid">
        <section class="card h1" id="nw" aria-label="Focus time"></section>
        <section class="card h1" id="alloc" aria-label="Syllabus coverage"></section>
        <section class="card h2 kpi" id="ret" aria-label="Experience points"></section>
        <section class="card glass h2 kpi" id="cash" aria-label="Studied today"></section>
        <section class="card glass h2 kpi" id="pay" aria-label="Next deadlines"></section>
        <section class="card glass h2 kpi" id="goals" aria-label="Grade targets"></section>
        <section class="card h3" id="flow" aria-label="Problem solving"></section>
        <section class="card h3" id="crypto" aria-label="Mastery"></section>
        <section class="card h3" id="stocks" aria-label="This week"></section>
      </div>
    </div>
<div class="tip" id="tip"></div>`;

const COURSE_COL = ["#596b3e", "#6c8490", "#b08c50", "#8d7a9e", "#739588", "#b57869"];

function mount(root, data, onNavigate) {
  let alive = true;
  const frames = new Set();
  const RAF = (cb) => { if (!alive) return 0; const id = requestAnimationFrame((t) => { frames.delete(id); if (alive) cb(t); }); frames.add(id); return id; };
  const $id = (id) => root.querySelector("#" + id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-reduced-motion") === "true";
  const ACC = "#596b3e", T2 = "#56654b", T3 = "#6a785f", HAIR = "#dce4d4";
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
  const C = data.courses.map((c, i) => ({ ...c, col: COURSE_COL[i % COURSE_COL.length] }));
  const S = { period: "12W" };
  const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, "0")}m` : `${Math.round(m)}m`);
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  function series() {
    const n = S.period === "4W" ? 4 : S.period === "12W" ? 12 : data.weeks.length;
    return data.weeks.slice(-n);
  }

  function bg({ top, base, bottom, core }) {
    return "";
  }
  // Notia palette: graphite-sage, graphite, dusty mauve, sand, moss, soft lime.
  const GR = {
    sage: { top: "#c9d3c0", base: "#435243", bottom: "#677866", core: "#0a110a" },
    graph: { top: "#9a9aa0", base: "#36363a", bottom: "#505055", core: "#060608" },
    mauve: { top: "#e2c9cf", base: "#7d5663", bottom: "#a17d88", core: "#1b0c11" },
    sand: { top: "#efdcb4", base: "#9a7a44", bottom: "#b8955e", core: "#1a1105" },
    moss: { top: "#b8d6be", base: "#3d6b4d", bottom: "#5c8a69", core: "#06150c" },
    lime: { top: "#f3fbd2", base: "#a9c25a", bottom: "#c7da86", core: "#141a04" },
  };
  function smoothPath(P, move = true) {
    let d = (move ? "M" : "L") + `${P[0][0]},${P[0][1]}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2, k = 0.17;
      d += `C${p1[0] + (p2[0] - p0[0]) * k},${p1[1] + (p2[1] - p0[1]) * k} ${p2[0] - (p3[0] - p1[0]) * k},${p2[1] - (p3[1] - p1[1]) * k} ${p2[0]},${p2[1]}`;
    }
    return d;
  }
  const P2 = (r, a) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)];
  const F = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    ",": ["000", "000", "000", "000", "000", "010", "100"],
    " ": ["000", "000", "000", "000", "000", "000", "000"],
  };
  function DotNumber(host, pitch) {
    const cols = 48, svg = el("svg", { class: "dots", "aria-hidden": "true" }, host), cells = [];
    for (let c = 0; c < cols; c++) for (let r = 0; r < 7; r++) {
      const ci = el("circle", { cx: c * pitch + pitch / 2, cy: r * pitch + pitch / 2, r: pitch * 0.36, fill: "#596b3e", opacity: 0 }, svg);
      ci.style.transitionDelay = c * 7 + "ms";
      cells.push([c, r, ci]);
    }
    const set = (t) => {
      const on = new Set();
      let x = 0;
      for (const ch of t) { const g = F[ch] || F[" "]; const w = g[0].length; for (let r = 0; r < 7; r++) for (let k = 0; k < w; k++) if (g[r][k] === "1") on.add((x + k) * 8 + r); x += w + 1; }
      const used = Math.max(1, x - 1);
      for (const [c, r, ci] of cells) { const v = on.has(c * 8 + r); ci.setAttribute("opacity", v ? 1 : c < used ? 0.08 : 0); ci.style.transform = v ? "none" : "scale(.55)"; }
      svg.setAttribute("width", used * pitch); svg.setAttribute("height", 7 * pitch); svg.setAttribute("viewBox", `0 0 ${used * pitch} ${7 * pitch}`);
    };
    let raf = 0, cur = 0;
    return {
      count(toMin, dur = 900) {
        cancelAnimationFrame(raf);
        const from = cur, t0 = performance.now();
        let last = "";
        const f = (now) => {
          const t = reduce ? 1 : Math.min(1, (now - t0) / dur);
          cur = from + (toMin - from) * ease(t);
          const h = Math.floor(cur / 60), m = Math.round(cur % 60);
          const s = h ? `${h}H ${String(m).padStart(2, "0")}M` : `${m}M`;
          if (s !== last) { set(s); last = s; }
          if (t < 1) raf = RAF(f);
        };
        raf = RAF(f);
      },
    };
  }
  function tween(node, to, fmt, dur = 900) {
    const from = +node.dataset.v || 0, t0 = performance.now();
    node.dataset.v = to;
    (function f(now) { const t = reduce ? 1 : Math.min(1, (now - t0) / dur); node.textContent = fmt(from + (to - from) * ease(t)); if (t < 1) RAF(f); })(t0);
  }
  const tip = $id("tip");
  function showTip(x, y, title, rows) {
    tip.innerHTML = `<div class="t">${esc(title)}</div>` + rows.map(([k, v, c]) => `<div class="r"><span>${c ? `<i style="background:${c}"></i>` : ""}${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
    tip.classList.add("on");
    const r = tip.getBoundingClientRect();
    let L = x + 16, T = y - r.height - 14;
    if (L + r.width > innerWidth - 8) L = x - r.width - 16;
    if (T < 8) T = y + 16;
    tip.style.left = L + "px"; tip.style.top = T + "px";
  }
  const hideTip = () => tip.classList.remove("on");

  /* ---- Focus time: weekly minutes, streamed by course ---- */
  const nw = $id("nw");
  nw.innerHTML = `${bg(GR.sage)}<div class="in-c">
  <div class="row hrow" style="justify-content:space-between"><div class="ttl">Focus time</div>
    <div class="legend">${C.map((c) => `<span><i style="background:${c.col}"></i>${esc(c.code)}</span>`).join("")}</div></div>
  <div class="row" style="margin-top:16px;align-items:flex-end;gap:16px;flex-wrap:wrap"><div class="nwn"></div>
    <div style="padding-bottom:6px"><div class="delta nwd"></div><div class="muted nwc" style="margin-top:3px"></div></div></div>
  <svg class="nws" style="position:absolute;left:0;right:0;bottom:0;display:block" aria-hidden="true"></svg></div><div class="rim"></div>`;
  const nwNum = DotNumber(nw.querySelector(".nwn"), innerWidth < 520 ? 5 : 6.4);
  let nwGrow = 0, nwRaf = 0, nwData = null;
  function drawNW() {
    const svg = nw.querySelector(".nws"), W = nw.clientWidth, Hh = 220, top = 26, bot = 26, mid = top + (Hh - top - bot) / 2;
    svg.setAttribute("width", W); svg.setAttribute("height", Hh); svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
    const D = nwData, n = D.length;
    const tots = D.map((w) => sum(w.byCourse));
    const mx = Math.max(30, ...tots), half = (Hh - top - bot) / 2;
    const X = (i) => (n === 1 ? W / 2 : -20 + (i / (n - 1)) * (W + 40));
    const g = ease(nwGrow);
    // each week: cumulative band heights per course (min sliver so empty weeks still read as a calm line)
    const lay = D.map((w) => { let acc = 0; return w.byCourse.map((v) => { acc += (v / mx) * half * g; return Math.max(1.2, acc); }); });
    const band = (k) => { const T = D.map((_, i) => [X(i), mid - lay[i][k]]), B = D.map((_, i) => [X(i), mid + lay[i][k]]).reverse(); return smoothPath(T) + smoothPath(B, false) + "Z"; };
    const marks = n > 2 ? [Math.round((n - 1) * 0.2), Math.round((n - 1) * 0.6), n - 1] : [n - 1];
    svg.innerHTML = `
    <defs><linearGradient id="nwf" x1="0" x2="1"><stop offset="0" stop-color="#596b3e" stop-opacity="0"/><stop offset=".22" stop-color="#596b3e" stop-opacity="1"/></linearGradient>
      <mask id="nwm"><rect width="${W}" height="${Hh}" fill="url(#nwf)"/></mask></defs>
    <g mask="url(#nwm)">${C.map((c, k) => C.length - 1 - k).map((k) => `<path d="${band(k)}" fill="${C[k].col}" opacity=".95"/>`).join("")}</g>
    ${marks.map((i, k) => { const x = Math.min(W - 40, Math.max(40, X(i))); return `<g style="opacity:${g > 0.6 ? 1 : 0};transition:opacity .4s ${k * 0.08}s">
      <line x1="${x}" x2="${x}" y1="${top - 4}" y2="${Hh - bot + 4}" stroke="rgba(0,0,0,.5)" stroke-width="1.5"/>
      <rect x="${x - 36}" y="${top - 14}" width="72" height="22" rx="11" fill="#edf2e5"/><text x="${x}" y="${top + 1}" text-anchor="middle" font-size="11" font-weight="600" fill="#435b31" font-family="var(--font-mono)">${fmtMin(tots[i])}</text>
      <rect x="${x - 32}" y="${Hh - bot - 8}" width="64" height="22" rx="11" fill="#edf2e5"/><text x="${x}" y="${Hh - bot + 7}" text-anchor="middle" font-size="10.5" font-weight="500" fill="#56654b" font-family="var(--font-mono)">${esc(D[i].label)}</text></g>`; }).join("")}
    <line class="hl" y1="${top}" y2="${Hh - bot}" stroke="#596b3e" stroke-width="1.5" opacity="0"/>
    <rect width="${W}" height="${Hh}" fill="transparent" class="hit"/>`;
    const hit = svg.querySelector(".hit"), hl = svg.querySelector(".hl");
    hit.onpointermove = (e) => {
      const r = svg.getBoundingClientRect(), z = r.width / W, x = (e.clientX - r.left) / z;
      const i = n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round(((x + 20) / (W + 40)) * (n - 1))));
      const w = D[i];
      hl.setAttribute("x1", X(i)); hl.setAttribute("x2", X(i)); hl.setAttribute("opacity", 1);
      showTip(r.left + X(i) * z, r.top + (mid - lay[i][C.length - 1 || 0]) * z, "Week of " + w.label, [...C.map((c, k) => [c.code, fmtMin(w.byCourse[k]), c.col]).reverse(), ["Total", fmtMin(sum(w.byCourse))]]);
    };
    hit.onpointerleave = () => { hl.setAttribute("opacity", 0); hideTip(); };
  }
  function updateNW() {
    nwData = series();
    const D = nwData, total = sum(D.map((w) => sum(w.byCourse)));
    const all = data.weeks, n = D.length, prev = sum(all.slice(-2 * n, -n).map((w) => sum(w.byCourse)));
    nwNum.count(total);
    nw.querySelector(".nwd").textContent = prev > 0 ? ((total >= prev ? "↑ " : "↓ ") + Math.abs(((total - prev) / prev) * 100).toFixed(0) + "%") : total > 0 ? "First weeks logged" : "";
    nw.querySelector(".nwc").textContent = total ? `focused, last ${n} weeks${prev > 0 ? " vs the " + n + " before" : ""}` : "No focus sessions logged yet";
    if (!C.length) return;
    cancelAnimationFrame(nwRaf);
    const t0 = performance.now();
    nwGrow = 0;
    const f = (now) => { nwGrow = reduce ? 1 : Math.min(1, (now - t0) / 1100); drawNW(); if (nwGrow < 1) nwRaf = RAF(f); };
    nwRaf = RAF(f);
  }

  /* ---- Syllabus coverage: half gauge of ticks, split by course ---- */
  const al = $id("alloc");
  const covTotal = sum(data.coverage.map((c) => c.total)), covDone = sum(data.coverage.map((c) => c.covered));
  al.innerHTML = `${bg(GR.graph)}<div class="in-c">
  <div class="row" style="justify-content:space-between"><div class="ttl">Syllabus coverage</div><span class="chip" style="background:rgba(89,107,62,.12)">practised+</span></div>
  <svg class="alg" width="300" height="168" viewBox="-150 -150 300 168" style="position:absolute;left:50%;margin-left:-150px;top:66px" aria-hidden="true"></svg>
  <div class="all" style="position:absolute;left:24px;right:24px;bottom:18px"></div></div><div class="rim"></div>`;
  function updateAlloc() {
    const n = 56, svg = al.querySelector(".alg");
    let s = "";
    // ticks are allotted to courses by share of all topics; each course's slice lights up as far as it is covered
    const bounds = [];
    let acc = 0;
    data.coverage.forEach((c, k) => { const f = covTotal ? c.total / covTotal : 0; bounds.push([acc, acc + f, c.total ? c.covered / c.total : 0, k]); acc += f; });
    for (let i = 0; i <= n; i++) {
      const f = i / n, a = 180 + f * 180;
      const b = bounds.find(([lo, hi]) => f >= lo && f <= hi + 1e-9) || [0, 1, 0, 0];
      const within = b[1] > b[0] ? (f - b[0]) / (b[1] - b[0]) : 0;
      const lit = within <= b[2] && b[2] > 0;
      const col = C[b[3]]?.col ?? "#596b3e";
      const [x1, y1] = P2(136, a), [x2, y2] = P2(i % 7 === 0 ? 112 : 118, a);
      s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-opacity="${lit ? 1 : 0.22}" stroke-width="3.2" stroke-linecap="round" style="opacity:0;animation:tk .4s ${reduce ? 0 : i * 12}ms forwards"/>`;
    }
    const pct = covTotal ? Math.round((covDone / covTotal) * 100) : 0;
    s += `<text y="-22" text-anchor="middle" font-family="var(--font-sans)" font-weight="300" font-size="52" fill="#435b31" letter-spacing="-2">${pct}<tspan font-size="17" dy="-24" fill="${T2}">%</tspan></text><text y="0" text-anchor="middle" font-size="12" font-weight="500" fill="${T3}" font-family="var(--font-sans)">${covDone} of ${covTotal} topics</text>`;
    svg.innerHTML = `<style>@keyframes tk{to{opacity:1}}</style>` + s;
    al.querySelector(".all").innerHTML = data.coverage.map((c, i) => `<div class="row" style="height:30px;${i ? "border-top:1px solid rgba(89,107,62,.1)" : ""}"><i style="width:8px;height:8px;border-radius:50%;background:${C[i]?.col}"></i><span style="flex:1;font-size:13px;font-weight:500">${esc(c.code)}</span><span class="mono muted" style="width:52px;text-align:right">${c.total ? Math.round((c.covered / c.total) * 100) : 0}%</span><span class="mono" style="width:56px;text-align:right;font-size:13px">${c.covered}/${c.total}</span></div>`).join("");
  }

  /* ---- KPI: XP (solid accent tile) ---- */
  const ret = $id("ret");
  ret.classList.add("solid");
  ret.innerHTML = `${bg(GR.lime)}<div class="in-c" style="color:#121405"><div class="row" style="justify-content:space-between"><div class="cap">Experience</div><span class="chip">+${data.xp.week} this week</span></div>
  <div style="position:absolute;left:22px;bottom:34px;display:flex;align-items:baseline;gap:8px"><span class="big rtv" style="font-size:52px">0</span><span style="font:600 14px var(--font-mono)">XP</span></div>
  <div class="rtp" style="position:absolute;left:24px;bottom:14px;font-size:11.5px;opacity:.6">+${data.xp.today} today · from logged work only</div></div><div class="rim"></div>`;
  function updateRet() { tween(ret.querySelector(".rtv"), data.xp.total, (v) => Math.round(v).toLocaleString("en-US")); }

  /* ---- KPI: studied today, ticks toward the daily goal ---- */
  const cash = $id("cash");
  cash.innerHTML = `<div class="in-c"><div class="row" style="justify-content:space-between"><div class="cap">Studied today</div><span class="muted">${data.today.sessions} session${data.today.sessions === 1 ? "" : "s"}</span></div>
  <div class="row" style="margin-top:14px;align-items:baseline;justify-content:space-between"><span class="big csv" style="font-size:38px">0</span><span class="mono" style="font-size:13px;color:var(--t2)">of ${data.today.goal} min</span></div>
  <svg class="cst" width="100%" height="22" style="position:absolute;left:24px;right:24px;bottom:22px;width:calc(100% - 48px)" aria-hidden="true"></svg></div>`;
  function updateCash() {
    tween(cash.querySelector(".csv"), data.today.minutes, (x) => Math.round(x) + " min");
    const svg = cash.querySelector(".cst"), W = svg.getBoundingClientRect().width || 220, n = 36, f = Math.min(1, data.today.minutes / Math.max(1, data.today.goal));
    let s = "";
    for (let i = 0; i < n; i++) { const x = 1 + (i * (W - 2)) / (n - 1), on = f > 0 && i / (n - 1) <= f; s += `<line x1="${x}" x2="${x}" y1="${i % 6 === 0 ? 2 : 8}" y2="20" stroke-width="1.6" stroke-linecap="round" style="stroke:${on ? "var(--tick-on)" : "var(--tick-off)"};transition:stroke .2s ${i * 14}ms"/>`; }
    svg.innerHTML = s;
  }

  /* ---- KPI: next deadlines ---- */
  const pay = $id("pay");
  function updatePay() {
    const D = data.deadlines.slice(0, 3);
    pay.innerHTML = `<div class="in-c" style="padding-bottom:14px"><div class="row" style="justify-content:space-between"><div class="cap">Next deadlines</div><span class="mono muted">${data.deadlines.length ? "30 days" : ""}</span></div>
  <div style="margin-top:8px">${D.length ? D.map((d, i) => `<div class="row" style="height:36px;${i ? "border-top:1px solid var(--line)" : ""}"><i style="width:26px;height:26px;border-radius:8px;background:var(--tile);display:grid;place-items:center;font:600 10px var(--font-mono);font-style:normal">${esc(d.course.replace(/\D/g, "").slice(0, 3))}</i><span style="flex:1;min-width:0;font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d.title)}</span><span class="mono muted">${d.days === 0 ? "today" : d.days === 1 ? "1 day" : d.days + " days"}</span></div>`).join("") : `<div class="muted" style="margin-top:22px">Nothing due in the next 30 days.</div>`}</div></div>`;
  }

  /* ---- KPI: grade targets (secured vs target) ---- */
  const goals = $id("goals");
  function updateGoals() {
    const G = data.targets.slice(0, 3);
    goals.innerHTML = `<div class="in-c"><div class="row" style="justify-content:space-between"><div class="cap">Secured toward target</div></div>
  ${G.length ? G.map((g, k) => `<div style="margin-top:${k ? 9 : 12}px"><div class="row" style="justify-content:space-between;font-size:12.5px;font-weight:500"><span>${esc(g.code)}</span><span class="mono" style="font-weight:500">${g.secured.toFixed(1)}%<span class="muted"> of ${g.target}%</span></span></div>
    <svg width="100%" height="10" style="margin-top:5px;display:block" class="gl" data-f="${Math.min(1, g.secured / Math.max(1, g.target))}" aria-hidden="true"></svg></div>`).join("") : `<div class="muted" style="margin-top:22px">Add a course to track targets.</div>`}</div>`;
    RAF(() => goals.querySelectorAll(".gl").forEach((svg, k) => {
      const W = svg.getBoundingClientRect().width, n = 40, f = +svg.dataset.f;
      let s = "";
      for (let i = 0; i < n; i++) { const x = 1 + (i * (W - 2)) / (n - 1), on = f > 0 && i / (n - 1) <= f; s += `<line x1="${x}" x2="${x}" y1="${i % 8 === 0 ? 0 : 3}" y2="10" stroke-width="1.6" stroke-linecap="round" style="stroke:${on ? "var(--tick-on)" : "var(--tick-off)"};opacity:0;animation:tk2 .3s ${reduce ? 0 : 300 + k * 150 + i * 12}ms forwards"/>`; }
      svg.innerHTML = "<style>@keyframes tk2{to{opacity:1}}</style>" + s;
    }));
  }

  /* ---- Problem solving: solved above, not-yet below (mirrored waves) ---- */
  const flow = $id("flow");
  const AT = data.attempts;
  const totalInd = sum(AT.independent);
  flow.innerHTML = `${bg(GR.mauve)}<div class="in-c">
  <div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="ttl">Problem solving</div><div class="muted" style="margin-top:4px"><span class="mono" style="color:${ACC}">${totalInd}</span> solved on your own · 6 weeks</div></div>
    <div class="legend" style="flex-direction:column;gap:4px;align-items:flex-end"><span><i style="background:#596b3e"></i>Solved</span><span><i style="background:rgba(89,107,62,.5)"></i>On your own</span><span><i style="background:#b57869"></i>Not yet</span></div></div>
  <svg class="fls" style="position:absolute;left:0;bottom:12px" aria-hidden="true"></svg></div><div class="rim"></div>`;
  let flowRaf = 0;
  function updateFlow(instant) {
    const svg = flow.querySelector(".fls"), W = flow.clientWidth, Hh = 236, L = 40, R = W - 30, mid = Hh / 2, lab = 16, amp = mid - lab - 8;
    const max = Math.max(4, ...AT.solved, ...AT.notYet);
    const step = Math.max(1, Math.ceil(max / 3));
    svg.setAttribute("width", W); svg.setAttribute("height", Hh); svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
    const X = (i) => L + (i / (AT.labels.length - 1)) * (R - L);
    cancelAnimationFrame(flowRaf);
    const t0 = instant ? -1e6 : performance.now();
    const frame = (now) => {
      const g = ease(reduce ? 1 : Math.min(1, (now - t0) / 1200));
      const path = (arr, dir) => smoothPath(arr.map((v, i) => [X(i), mid + dir * (lab + (v / max) * amp * g)]));
      let s = "";
      [0, step, step * 2, step * 3].forEach((v) => {
        const yT = mid - lab - (v / max) * amp, yB = mid + lab + (v / max) * amp;
        if (v > max) return;
        s += `<line x1="${L}" x2="${R}" y1="${yT}" y2="${yT}" stroke="${HAIR}"/><line x1="${L}" x2="${R}" y1="${yB}" y2="${yB}" stroke="${HAIR}"/>
        <text x="${L - 10}" y="${yT + 3.5}" text-anchor="end" font-size="10" fill="${T3}" font-family="var(--font-mono)">${v}</text><text x="${L - 10}" y="${yB + 3.5}" text-anchor="end" font-size="10" fill="${T3}" font-family="var(--font-mono)">${v}</text>`;
      });
      AT.labels.forEach((m, i) => (s += `<text x="${X(i)}" y="${mid + 4}" text-anchor="middle" font-size="10" font-weight="500" fill="rgba(89,107,62,.75)" font-family="var(--font-mono)">${esc(m)}</text>`));
      s += `<path d="${path(AT.independent, -1)}" fill="none" stroke="#596b3e" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>`;
      s += `<path d="${path(AT.solved, -1)}" fill="none" stroke="#596b3e" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<path d="${path(AT.notYet, 1)}" fill="none" stroke="#b57869" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<line class="hl" y1="10" y2="${Hh - 10}" stroke="#596b3e" stroke-opacity=".5" opacity="0"/><rect class="hit" x="${L - 10}" width="${R - L + 20}" height="${Hh}" fill="transparent"/>`;
      svg.innerHTML = s;
      const hit = svg.querySelector(".hit"), hl = svg.querySelector(".hl");
      hit.onpointermove = (e) => {
        const r = svg.getBoundingClientRect(), z = r.width / W, x = (e.clientX - r.left) / z, n = AT.labels.length - 1;
        const i = Math.max(0, Math.min(n, Math.round(((x - L) / (R - L)) * n)));
        hl.setAttribute("x1", X(i)); hl.setAttribute("x2", X(i)); hl.setAttribute("opacity", 1);
        showTip(r.left + X(i) * z, r.top + (mid - lab - (AT.solved[i] / max) * amp) * z, "Week of " + AT.labels[i], [["Solved", String(AT.solved[i]), "#596b3e"], ["On your own", String(AT.independent[i]), "rgba(89,107,62,.5)"], ["Not yet", String(AT.notYet[i]), "#b57869"]]);
      };
      hit.onpointerleave = () => { hl.setAttribute("opacity", 0); hideTip(); };
      if (g < 1) flowRaf = RAF(frame);
    };
    flowRaf = RAF(frame);
  }

  /* ---- Mastery: band split + per-course activity sparklines ---- */
  const cr = $id("crypto");
  const M = data.mastery, mTotal = sum(M.bands.map((b) => b.count)), strong = sum(M.bands.filter((b) => b.key === "proficient" || b.key === "secure").map((b) => b.count));
  cr.innerHTML = `${bg(GR.sand)}<div class="in-c"><div class="row" style="justify-content:space-between"><div class="ttl">Mastery</div><span class="muted">evidence only</span></div>
  <div class="row" style="margin-top:12px;align-items:flex-end;justify-content:space-between"><span><span class="big crv">0</span><span class="muted"> of ${mTotal} topics</span></span><span style="padding-bottom:4px" class="muted">proficient+</span></div>
  <div class="crb" style="margin-top:14px"></div>
  <div class="crl" style="position:absolute;left:24px;right:24px;bottom:12px"></div></div><div class="rim"></div>`;
  function spark(arr, i) {
    const W = 84, H = 28, mx = Math.max(1, ...arr), Y = (v) => H - 3 - (v / mx) * (H - 6);
    const P = arr.map((v, k) => [2 + (k / (arr.length - 1)) * (W - 6), Y(v)]), e = P[P.length - 1], gid = "sg" + i + Math.random().toString(36).slice(2, 6);
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#596b3e" stop-opacity=".16"/><stop offset="1" stop-color="#596b3e" stop-opacity="0"/></linearGradient></defs>
    <path d="${smoothPath(P)}L${e[0]},${H}L${P[0][0]},${H}Z" fill="url(#${gid})"/><path d="${smoothPath(P)}" fill="none" stroke="#596b3e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${e[0]}" cy="${e[1]}" r="3" fill="${arr[arr.length - 1] > 0 ? ACC : "#596b3e"}" stroke="rgba(0,0,0,.35)" stroke-width="1"/></svg>`;
  }
  function updateCrypto() {
    tween(cr.querySelector(".crv"), strong, (x) => String(Math.round(x)));
    const order = ["secure", "proficient", "developing", "emerging", "not_enough_evidence"];
    const B = order.map((k) => M.bands.find((b) => b.key === k)).filter((b) => b && b.count > 0);
    const tone = { secure: 0.95, proficient: 0.75, developing: 0.55, emerging: 0.38, not_enough_evidence: 0.16 };
    cr.querySelector(".crb").innerHTML = mTotal
      ? `<div style="display:flex;gap:3px;height:6px">${B.map((b, i) => `<div class="crs" style="flex:0 0 calc(${(b.count / mTotal) * 100}% - 2px);border-radius:3px;background:rgba(89,107,62,${tone[b.key]});transform-origin:left;transform:scaleX(${reduce ? 1 : 0});transition:transform .8s var(--ease) ${0.1 + i * 0.08}s"></div>`).join("")}</div>
    <div class="mono muted" style="margin-top:7px;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${B.map((b) => `${b.label.replace("Not enough evidence", "No evidence")} ${b.count}`).join(" · ")}</div>`
      : "";
    RAF(() => RAF(() => cr.querySelectorAll(".crs").forEach((b) => (b.style.transform = "scaleX(1)"))));
    cr.querySelector(".crl").innerHTML = M.perCourse.slice(0, 3).map((c, i) => `<div class="row" style="height:46px;${i ? "border-top:1px solid rgba(89,107,62,.1)" : ""}">
    <div style="flex:1;min-width:0"><div style="font-size:13.5px;font-weight:500">${esc(c.code)}</div><div class="mono muted" style="font-size:10.5px">problems · 7 wks</div></div>${spark(c.trend, i)}
    <div style="width:96px;text-align:right;white-space:nowrap"><div class="mono" style="font-size:13px">${c.strong}/${c.total}</div><div class="mono" style="font-size:10.5px;color:${T3}">${c.evidenced} evidenced</div></div></div>`).join("");
  }

  /* ---- This week: capsule per weekday ---- */
  const st = $id("stocks");
  const WK = data.week.days, WV = data.week.minutes;
  st.innerHTML = `${bg(GR.moss)}<div class="in-c"><div class="ttl">This week</div>
  <div style="margin-top:14px"><span class="big stv" style="font-size:34px">0</span></div><div class="row" style="margin-top:6px;gap:8px"><span class="delta">${WV.filter((v) => v > 0).length} day${WV.filter((v) => v > 0).length === 1 ? "" : "s"}</span><span class="muted">with focus time · no streaks</span></div>
  <svg class="sts" style="position:absolute;left:18px;bottom:14px" aria-hidden="true"></svg></div><div class="rim"></div>`;
  function updateStocks(instant) {
    if (!instant) tween(st.querySelector(".stv"), sum(WV), (x) => fmtMin(x));
    const svg = st.querySelector(".sts"), W = st.clientWidth - 36, Hh = 150, pb = 18, n = WV.length, bw = Math.min(20, (W - 30) / n - 6), max = Math.max(60, ...WV), gap = (W - 30 - bw * n) / (n - 1);
    svg.setAttribute("width", W); svg.setAttribute("height", Hh);
    const Y = (x) => (Hh - pb) * (1 - x / max);
    let s = "";
    [0, Math.round(max / 2), max].forEach((t) => (s += `<text x="0" y="${Y(t) + 3.5}" font-size="9" fill="${T3}" font-family="var(--font-mono)">${t >= 60 ? Math.round(t / 60) + "h" : t + "m"}</text>`));
    WV.forEach((x, i) => {
      const X0 = 30 + i * (bw + gap), today = i === data.week.todayIndex;
      s += `<rect x="${X0}" y="${Y(max)}" width="${bw}" height="${Hh - pb - Y(max)}" rx="${bw / 2}" fill="rgba(0,0,0,.28)"/>
      <rect class="sb" x="${X0}" y="${Hh - pb}" width="${bw}" height="0" rx="${bw / 2}" fill="${today ? ACC : "#596b3e"}" data-y="${Y(x)}" data-h="${Hh - pb - Y(x)}" style="transition:y .8s var(--ease) ${i * 70}ms,height .8s var(--ease) ${i * 70}ms"/>
      <text x="${X0 + bw / 2}" y="${Hh - 3}" text-anchor="middle" font-size="9.5" fill="${today ? "#596b3e" : T3}" font-family="var(--font-mono)">${WK[i].slice(0, 2)}</text>
      <rect class="hit" x="${X0 - 4}" y="0" width="${bw + 8}" height="${Hh}" fill="transparent" data-i="${i}"/>`;
    });
    svg.innerHTML = s;
    RAF(() => RAF(() => svg.querySelectorAll(".sb").forEach((b) => { b.setAttribute("y", b.dataset.y); b.setAttribute("height", b.dataset.h); })));
    svg.querySelectorAll(".hit").forEach((h) => { h.onpointermove = (e) => { const i = +h.dataset.i; showTip(e.clientX, e.clientY, WK[i], [["Focused", fmtMin(WV[i]), "#596b3e"]]); }; h.onpointerleave = hideTip; });
  }

  /* ---------- controls + clicks through to the real pages ---------- */
  const seg = $id("period");
  seg.innerHTML = ["4W", "12W", "26W"].map((k) => `<button type="button" aria-pressed="${S.period === k}">${k}</button>`).join("");
  seg.querySelectorAll("button").forEach((b) => (b.onclick = () => { S.period = b.textContent; seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); updateNW(); }));
  const links = { alloc: "/courses", goals: "/grades", pay: "/plan", crypto: "/courses", ret: "/progress" };
  for (const [id, href] of Object.entries(links)) { const c = $id(id); c.style.cursor = "pointer"; c.onclick = () => onNavigate?.(href); }

  function updateAll() { updateNW(); updateAlloc(); updateRet(); updateCash(); updatePay(); updateGoals(); updateFlow(); updateCrypto(); updateStocks(); }
  let rz;
  const ro = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (!nwData) return; cancelAnimationFrame(nwRaf); nwGrow = 1; if (C.length) drawNW(); updateFlow(true); updateStocks(true); updateCash(); updateGoals(); }, 120); });
  ["nw", "flow", "stocks", "cash"].forEach((id) => ro.observe($id(id)));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (!alive) return;
    $id("grid").classList.add("in");
    root.querySelectorAll(".card").forEach((c, i) => (c.style.transitionDelay = reduce ? "0ms" : i * 60 + "ms"));
    updateAll();
  });
  return () => { alive = false; frames.forEach((f) => cancelAnimationFrame(f)); ro.disconnect(); clearTimeout(rz); };
}

export function StudyBento({ data, title = "Your study", subtitle = "", className = "", onNavigate }: { data: StudyStats; title?: string; subtitle?: string; className?: string; onNavigate?: (href: string) => void }) {
  const ref = React.useRef(null);
  const router = useRouter();
  const nav = React.useRef(onNavigate);
  React.useEffect(() => {
    nav.current = onNavigate ?? ((h) => router.push(h));
  });
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = markup({ title, subtitle });
    const stop = mount(el, data, (h) => nav.current?.(h));
    return () => { stop(); el.innerHTML = ""; };
  }, [data, title, subtitle]);
  return (
    <>
      <style>{BENTO_CSS}</style>
      <div ref={ref} className={`fpb ${className}`} />
    </>
  );
}
export default StudyBento;
