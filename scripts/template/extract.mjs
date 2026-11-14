// Extract a subtree from the remake's SSR HTML (all breakpoints) and convert it to exact JSX.
import fs from "node:fs";
import { parse } from "/Users/saintxxx/.remake/node_modules/parse5/dist/index.js";
const [src, selClass, outFile, compName, slotClass] = process.argv.slice(2);
const doc = parse(fs.readFileSync(src, "utf8"));
const cls = (n) => (n.attrs || []).find((a) => a.name === "class")?.value || "";
function find(n) {
  if (n.tagName && cls(n).split(/\s+/).includes(selClass)) return n;
  for (const c of n.childNodes || []) { const r = find(c); if (r) return r; }
  if (n.content) return find(n.content);
  return null;
}
const node = find(doc);
if (!node) { console.error("not found", selClass); process.exit(1); }
const VOID = new Set(["area","base","br","col","embed","hr","img","input","link","meta","source","track","wbr"]);
const ATTR = { autocomplete: "autoComplete", inputmode: "inputMode", enterkeyhint: "enterKeyHint", spellcheck: "spellCheck", contenteditable: "contentEditable", novalidate: "noValidate", class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength", crossorigin: "crossOrigin", srcset: "srcSet", autoplay: "autoPlay", playsinline: "playsInline", fetchpriority: "fetchPriority", "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "fill-rule": "fillRule", "clip-rule": "clipRule", "clip-path": "clipPath", "stroke-miterlimit": "strokeMiterlimit", "stop-color": "stopColor", "stop-opacity": "stopOpacity", "fill-opacity": "fillOpacity", "stroke-opacity": "strokeOpacity", "xlink:href": "xlinkHref", "xmlns:xlink": "xmlnsXlink", "font-size": "fontSize", "font-family": "fontFamily", "text-anchor": "textAnchor", "color-interpolation-filters": "colorInterpolationFilters", "flood-opacity": "floodOpacity", "stroke-dasharray": "strokeDasharray", "dominant-baseline": "dominantBaseline", allowfullscreen: "allowFullScreen", frameborder: "frameBorder", decoding: "decoding", loading: "loading", sizes: "sizes" };
const BOOL = new Set(["muted","loop","autoplay","playsinline","controls","hidden","disabled","checked","readonly","required","async","defer","novalidate","open","selected","multiple","default","allowfullscreen"]);
const camel = (p) => p.startsWith("--") ? p : p.replace(/^-ms-/, "ms-").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
function styleObj(s) {
  const out = {};
  // split on ; not inside parentheses
  let depth = 0, cur = "";
  for (const ch of s) { if (ch === "(") depth++; if (ch === ")") depth--; if (ch === ";" && depth === 0) { push(cur); cur = ""; } else cur += ch; }
  push(cur);
  function push(d) { const i = d.indexOf(":"); if (i < 0) return; const k = d.slice(0, i).trim(); const v = d.slice(i + 1).trim(); if (k) out[camel(k)] = v; }
  return out;
}
const esc = (t) => t.replace(/[{}<>]/g, (c) => `{"${c}"}`);
let appear = 0;
function jsx(n, ind) {
  const pad = "  ".repeat(ind);
  if (n.nodeName === "#text") { const t = n.value; return t.length ? pad + `{${JSON.stringify(t)}}` : ""; }
  if (n.nodeName === "#comment") return "";
  const tag = n.tagName;
  if (tag === "script" || tag === "style" || tag === "template" || tag === "noscript") return "";
  const attrs = [];
  let isAppear = false;
  for (const a of n.attrs) { if (a.name === "data-framer-appear-id") isAppear = true; }
  for (const a of n.attrs) {
    let name = ATTR[a.name] || a.name;
    if (a.name === "style") {
      let o = styleObj(a.value);
      // Framer's appear effects start hidden and are animated by its runtime; Notia renders the settled end state.
      if (isAppear) { o.opacity = "1"; o.transform = "none"; delete o.willChange; appear++; }
      attrs.push(`style={${JSON.stringify(o)}}`); continue;
    }
    if (!a.name.startsWith("data-") && !a.name.startsWith("aria-") && a.name.includes("-") && !ATTR[a.name]) name = camel(a.name);
    if (BOOL.has(a.name)) { attrs.push(`${name}={true}`); continue; }
    // Uncontrolled form fields: React wants defaultValue / defaultChecked for initial values.
    if ((tag === "input" || tag === "textarea" || tag === "select") && a.name === "value") { attrs.push(`defaultValue=${JSON.stringify(a.value)}`); continue; }
    if (tag === "input" && a.name === "checked") { attrs.push(`defaultChecked={true}`); continue; }
    if (tag === "video" && a.name === "preload") { attrs.push(`preload="auto" autoPlay={true}`); continue; }
    attrs.push(`${name}=${JSON.stringify(a.value)}`);
  }
  const open = `${pad}<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
  // A slot: keep the element itself, replace its children with {children}.
  if (slotClass && (n.attrs.find((a) => a.name === "class")?.value || "").split(/\s+/).includes(slotClass)) {
    return `${open}>\n${pad}  {children}\n${pad}</${tag}>`;
  }
  const kids = (n.childNodes || []).map((c) => jsx(c, ind + 1)).filter(Boolean);
  if (VOID.has(tag) || !kids.length) return `${open} />`;
  return `${open}>\n${kids.join("\n")}\n${pad}</${tag}>`;
}
const body = jsx(node, 2);
fs.writeFileSync(outFile, `/* eslint-disable */\n// @ts-nocheck -- generated verbatim from the template; Framer attributes and CSS variables aren't in React's types.\n// Ported verbatim from the Spartan template remake (site/index.html, .${selClass}). Do not restyle.\nexport function ${compName}(${slotClass ? "{ children }: { children?: React.ReactNode }" : ""}) {\n  return (\n${body}\n  );\n}\n`);
console.log(`${compName}: ${body.split("\n").length} lines, ${appear} appear elements settled`);
