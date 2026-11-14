// Derive Notia's components from the verbatim template ports by swapping CONTENT only:
// exact text literals, links and logo images become props. Markup, classes and styles stay the template's.
// Usage: node scripts/template/notia-content.mjs   (reads src/template/*.tsx, writes src/notia/*.tsx)
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const read = (f) => fs.readFileSync(path.join(root, "src/template", f), "utf8");
const write = (f, s) => {
  fs.mkdirSync(path.join(root, "src/notia"), { recursive: true });
  fs.writeFileSync(path.join(root, "src/notia", f), s);
};

/** Replace an exact substring; fail loudly if the template changed and it's no longer there. */
function swap(src, from, to, { all = false, count } = {}) {
  const n = src.split(from).length - 1;
  if (!n) throw new Error(`Not found in template: ${from.slice(0, 80)}`);
  if (count != null && n !== count) throw new Error(`Expected ${count}× but found ${n}×: ${from.slice(0, 80)}`);
  return all ? src.split(from).join(to) : src.replace(from, to);
}
const header = (name, from) => `/* eslint-disable */\n// @ts-nocheck -- derived from the verbatim template port (src/template/${from}); only content is swapped. Regenerate with scripts/template/notia-content.mjs.\n`;


/** Index just past the </div> that closes the <div ...> starting at `at` (self-closing divs don't count). */
function closeOf(src, at) {
  let depth = 0;
  const re = /<div\b[^>]*?(\/?)>|<\/div>/g;
  re.lastIndex = at;
  for (let m; (m = re.exec(src)); ) {
    if (m[0] === "</div>") depth--;
    else if (m[1] !== "/") depth++;
    if (depth === 0) return m.index + m[0].length;
  }
  throw new Error("unclosed div");
}

/* ───────────── Shell: nav labels/links, primary button, footer slot ───────────── */
{
  let s = read("shell.tsx");
  s = s.replace(/^\/\* eslint-disable \*\/\n\/\/ @ts-nocheck[^\n]*\n\/\/ Ported verbatim[^\n]*\n/, header("Shell", "shell.tsx"));
  s = s.replace(
    /export function Shell\(\{ children, footer \}: \{[^)]*\}\) \{/,
    `import Link from "next/link";\nimport type { NotiaNavItem } from "./types";\n\nexport function NotiaShell({ children, footer, nav, cta }: { children?: React.ReactNode; footer?: React.ReactNode; nav: NotiaNavItem[]; cta: { label: string; href: string } }) {`,
  );
  // The five template nav links → Notia's sections, rendered with the first link's exact markup.
  const start = s.indexOf('<a className="framer-1dk65z8 framer-12kasyw" href="./project"');
  const lastLabel = s.indexOf('{"Company"}');
  const end = s.indexOf("</a>", lastLabel) + "</a>".length;
  if (start < 0 || lastLabel < 0) throw new Error("nav links not found");
  const indent = s.slice(s.lastIndexOf("\n", start) + 1, start);
  const first = s.slice(start, s.indexOf("</a>", start) + 4);
  const item = first
    .replace('<a className="framer-1dk65z8 framer-12kasyw" href="./project" style={{"opacity":"0.65"}}>', '<Link key={n.href} className="framer-1dk65z8 framer-12kasyw" href={n.href} aria-current={n.active ? "page" : undefined} style={{ opacity: n.active ? 1 : 0.65 }}>')
    .replace('{"Works"}', "{n.label}")
    .replace(/<\/a>$/, "</Link>");
  s = s.slice(0, start) + `{nav.map((n) => (\n${indent}${item}\n${indent}))}` + s.slice(end);
  // Phone header: Framer switches this component to its open variant (framer-v-16di32a, styled by the template CSS)
  // and shows the links column (framer-1gkesmg). Same here, driven by React state instead of Framer's runtime.
  const phone = s.indexOf('data-framer-name="Phone"');
  if (phone < 0) throw new Error("phone header not found");
  const phoneTag = s.lastIndexOf("<div", phone);
  s = s.slice(0, phoneTag) + s.slice(phoneTag).replace('className="framer-TFhzF framer-PrkU3 framer-b2MlG framer-1fa40hx framer-v-1gsheem"', 'className={`framer-TFhzF framer-PrkU3 framer-b2MlG framer-1fa40hx ${menuOpen ? "framer-v-16di32a" : "framer-v-1gsheem"}`}');
  const burger = '<div className="framer-1i2hyxe" data-highlight="true" tabIndex="0">';
  const b = s.indexOf(burger, phone);
  if (b < 0) throw new Error("burger not found");
  s = s.slice(0, b) + '<div className="framer-1i2hyxe" data-highlight="true" tabIndex={0} role="button" aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={onMenu} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onMenu?.(); } }}>' + s.slice(b + burger.length);
  for (const [line, deg] of [["framer-1b2dvdv", 45], ["framer-1m9k4ub", -45]]) {
    const tag = `<div className="${line}" style={{`;
    const i = s.indexOf(tag, phone);
    if (i < 0) throw new Error(`${line} not found`);
    const tagEnd = s.indexOf("}} />", i);
    // the line's own "transform":"none" (Framer's resting state) would override the open-state rotation
    const rest = s.slice(i + tag.length, tagEnd).replace(/,?"transform":"none"/, "");
    s = s.slice(0, i) + `<div className="${line}" style={{ transform: menuOpen ? "rotate(${deg}deg)" : undefined, transition: "transform 200ms ease, top 200ms ease", ` + rest + s.slice(tagEnd);
  }
  const row = s.indexOf('<div className="framer-189xs7a">', phone);
  const rowEnd = closeOf(s, row);
  const ind = " ".repeat(row - s.lastIndexOf("\n", row) - 1);
  s = s.slice(0, rowEnd) + `\n${ind}{menuOpen && (\n${ind}  <div className="framer-1gkesmg">\n${ind}    {nav.map((n) => (\n${ind}      ${item.replace("<Link key={n.href}", "<Link key={n.href} onClick={onMenu}")}\n${ind}    ))}\n${ind}  </div>\n${ind})}` + s.slice(rowEnd);
  s = s.replace("export function NotiaShell({ children, footer, nav, cta }: { children?: React.ReactNode; footer?: React.ReactNode; nav: NotiaNavItem[]; cta: { label: string; href: string } }) {", "export function NotiaShell({ children, footer, nav, cta, menuOpen = false, onMenu }: { children?: React.ReactNode; footer?: React.ReactNode; nav: NotiaNavItem[]; cta: { label: string; href: string }; menuOpen?: boolean; onMenu?: () => void }) {");
  s = swap(s, 'href="./contact"', "href={cta.href}");
  s = swap(s, '{"Hire Team"}', "{cta.label}");
  s = swap(s, 'href="./"', 'href="/"', { all: true });
  write("shell.tsx", s);
}

/* ───────────── Hero: greeting, focus card, proof line, ticker ───────────── */
{
  let s = read("hero.tsx");
  s = s.replace(/^\/\* eslint-disable \*\/\n\/\/ @ts-nocheck[^\n]*\n\/\/ Ported verbatim[^\n]*\n/, header("Hero", "hero.tsx"));
  s = s.replace("export function Hero() {", `import type { HeroContent } from "./types";\n\nexport function NotiaHero({ c }: { c: HeroContent }) {`);
  s = swap(s, '{"Scale your ideas."}', "{c.lead}", { count: 1 });
  s = swap(s, '{" Build with AI."}', '{" " + c.title}', { count: 1 });
  s = swap(s, '{"Deploy custom neural agents, LLMs, and automation in one seamless flow."}', "{c.lede}", { count: 1 });
  s = swap(s, '{"Start Build"}', "{c.cta.label}", { count: 1 });
  s = swap(s, 'href="./contact"', "href={c.cta.href}", { count: 1 });
  s = swap(s, '{"Digital Brain"}', "{c.card.title}", { all: true, count: 2 });
  s = swap(s, '{"// Model v4.0.2"}', "{c.card.meta}", { all: true, count: 2 });
  s = swap(s, 'href="./digital-brain"', "href={c.card.href}", { all: true, count: 2 });
  s = swap(s, '{"+2,400 active deployments and 8,200 brands trust our high-performance architecture."}', "{c.proof}", { count: 1 });
  // Client logos (other companies' trademarks) → Notia ticker text in the same frames.
  const logos = ["FIkeNB0CMpKHgxqL0a3aPHKlAyQ", "nJbNnh8E8FlHfzjwzNY6HTfjGnE", "3EwtMm1CTn3V13Xu2ufZVUnW4", "C7otSLQhZagCjkAC4M6MX1Ns", "PNxA5d1umCQiNSezotkgCnArwqU"];
  logos.forEach((id, i) => {
    const re = new RegExp(`<img [^>]*src="/_ext/framerusercontent\\.com/images/${id}__[^"]+"[^>]*/>`, "g");
    const n = (s.match(re) || []).length;
    if (n !== 2) throw new Error(`logo ${id}: expected 2, found ${n}`);
    s = s.replace(re, `<span className="notia-ticker-text">{c.ticker[${i}] ?? ""}</span>`);
  });
  write("hero.tsx", s);
}


/* ───────────── Statement + bento: progress summary ───────────── */
{
  let s = read("statement.tsx");
  s = s.replace(/^\/\* eslint-disable \*\/\n\/\/ @ts-nocheck[^\n]*\n\/\/ Ported verbatim[^\n]*\n/, header("Statement", "statement.tsx"));
  s = s.replace("export function Statement() {", `import type { StatementContent } from "./types";\nimport { RevealText } from "./reveal-text";\n\nexport function NotiaStatement({ c }: { c: StatementContent }) {`);
  // The scroll-reveal sentence (one paragraph per breakpoint) → RevealText with the same paragraph style.
  let n = 0;
  for (;;) {
    const at = s.indexOf('<p style={{"fontFamily":"\\"Inter Display\\", \\"Inter Display Placeholder\\", sans-serif","fontWeight":"500"');
    if (at < 0) break;
    const styleStart = at + "<p style={".length;
    const styleEnd = s.indexOf("}}>", styleStart) + 1;
    const style = s.slice(styleStart, styleEnd);
    const end = s.indexOf("</p>", at) + 4;
    s = s.slice(0, at) + `<RevealText text={c.statement} pStyle={${style}} />` + s.slice(end);
    n++;
  }
  if (n !== 3) throw new Error(`reveal paragraphs: expected 3, found ${n}`);
  const counter = (lines, to) => {
    const from = lines.map((l) => `{${JSON.stringify(l)}}`);
    const re = new RegExp(from.map((x) => x.replace(/[$^*+?.()|[\]{}\\]/g, "\\$&")).join("\\s*"), "g");
    const m = s.match(re) || [];
    if (m.length !== 2) throw new Error(`counter ${lines.join("")}: expected 2, found ${m.length}`);
    s = s.replace(re, to);
  };
  counter(["$", "0", "M"], "{c.big.value}");
  counter(["0", "x"], "{c.small.value}");
  s = swap(s, '{"Empowering teams with intelligent tools that turn complex data into actionable business outcomes daily."}', "{c.intro}", { count: 1 });
  s = swap(s, '{"Revenue generated for our clients through AI-led optimizations."}', "{c.big.label}", { count: 1 });
  s = swap(s, '{"15,400"}', "{c.people.value}", { count: 1 });
  s = swap(s, '{" active agents"}', '{" " + c.people.label}', { count: 1 });
  s = swap(s, '{"Faster speed to market."}', "{c.small.label}", { count: 1 });
  s = swap(s, '{"Inference speed"}', "{c.dial.title}", { count: 1 });
  s = swap(s, '{"Real-time processing for enterprise-grade deployments."}', "{c.dial.label}", { count: 1 });
  s = swap(s, '{"The custom LLM they built for us reduced our support tickets by 80% while increasing user satisfaction."}', "{c.quote.text}", { count: 1 });
  s = swap(s, '{"CTO, Cigna"}', "{c.quote.by}", { count: 1 });
  s = swap(s, '{"//SPARTAN"}', '{"//NOTIA"}', { count: 1 });
  s = swap(s, '{"We are officially expanding our neural compute clusters to three new global regions, providing sub-50ms inference speeds for our enterprise partners across EMEA, APAC, and North America."}', "{c.news}", { count: 1 });
  // Client logo on the quote card → the course code, in the logo's frame.
  const re = /<img [^>]*src="\/_ext\/framerusercontent\.com\/images\/C7otSLQhZagCjkAC4M6MX1Ns__[^"]+"[^>]*\/>/g;
  if ((s.match(re) || []).length !== 1) throw new Error("quote logo not found");
  s = s.replace(re, '<span className="notia-ticker-text notia-ink">{c.quote.badge}</span>');
  write("statement.tsx", s);
}

console.log("src/notia: shell.tsx, hero.tsx, statement.tsx");
