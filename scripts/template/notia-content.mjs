// Derive Notia's components from the verbatim template ports by swapping CONTENT only:
// exact text literals, links and logo images become props. Markup, classes and styles stay the template's.
// Usage: node scripts/template/notia-content.mjs   (reads src/template/*.tsx, writes src/notia/*.tsx)
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const read = (f) => fs.readFileSync(path.join(root, "src/template", f), "utf8");
const write = (f, s) => {
  // The template's links pointed at other sites and opened new tabs; every Notia link is internal.
  s = s.replace(/ target="_blank"/g, "").replace(/ rel="noopener(?: noreferrer)?"/g, "");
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


/**
 * Replace every template scroll-reveal paragraph (a <p> of word spans of character spans) with RevealText,
 * keeping the paragraph's style and reading its two colours (lit first, faint later) from the character spans.
 */
function revealize(src, textExpr, expected) {
  let n = 0;
  for (let from = 0; ; ) {
    const at = src.indexOf('<p style={{"fontFamily":"\\"Inter Display\\", \\"Inter Display Placeholder\\", sans-serif","fontWeight":"500"', from);
    if (at < 0) break;
    const styleStart = at + "<p style={".length;
    const styleEnd = src.indexOf("}}>", styleStart) + 1;
    const end = src.indexOf("</p>", at) + 4;
    const body = src.slice(styleEnd, end);
    const colors = [...body.matchAll(/<span style=\{\{"color":("[^"]*")\}\}>/g)].map((m) => m[1]);
    if (colors.length < 10) { from = end; continue; } // not a character-split paragraph
    const lit = colors[0];
    const faint = colors.find((c) => c !== lit) ?? lit;
    src = src.slice(0, at) + `<RevealText text={${textExpr}} pStyle={${src.slice(styleStart, styleEnd)}} lit={${lit}} faint={${faint}} />` + src.slice(end);
    n++;
    from = at + 1;
  }
  if (n !== expected) throw new Error(`reveal paragraphs: expected ${expected}, found ${n}`);
  return src;
}

/* ───────────── Shell: nav labels/links, primary button, footer slot ───────────── */
{
  let s = read("shell.tsx");
  s = s.replace(/^\/\* eslint-disable \*\/\n\/\/ @ts-nocheck[^\n]*\n\/\/ Ported verbatim[^\n]*\n/, header("Shell", "shell.tsx"));
  s = s.replace(
    /export function Shell\(\{ children, footer \}: \{[^)]*\}\) \{/,
    `import Link from "next/link";\nimport type { NotiaNavItem } from "./types";\n\nexport function NotiaShell({ children, footer, nav, cta }: { children?: React.ReactNode; footer?: React.ReactNode; nav: NotiaNavItem[]; cta: { label: React.ReactNode; href: string } }) {`,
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
  s = s.replace("export function NotiaShell({ children, footer, nav, cta }: { children?: React.ReactNode; footer?: React.ReactNode; nav: NotiaNavItem[]; cta: { label: React.ReactNode; href: string } }) {", "export function NotiaShell({ children, footer, nav, cta, menuOpen = false, onMenu }: { children?: React.ReactNode; footer?: React.ReactNode; nav: NotiaNavItem[]; cta: { label: React.ReactNode; href: string }; menuOpen?: boolean; onMenu?: () => void }) {");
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
  // The focus card (with the template's video) is optional: the Dashboard no longer shows it.
  {
    const re = /\n          <div className="ssr-variant [^"]*">\n            <div className="framer-amm35g-container"[\s\S]*?\n          <\/div>(?=\n)/g;
    const n = (s.match(re) || []).length;
    if (n !== 2) throw new Error(`hero card blocks: expected 2, found ${n}`);
    s = s.replace(re, (block) => `\n          {c.card && (${block}\n          )}`);
  }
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

/** Header + signature for a derived section component. */
function derive(file, name, propsType, imports = [], client = false) {
  let s = read(file);
  s = s.replace(/^\/\* eslint-disable \*\/\n\/\/ @ts-nocheck[^\n]*\n\/\/ Ported verbatim[^\n]*\n/, header(name, file) + (client ? '"use client";\n' : ""));
  const orig = name.replace(/^Notia/, "");
  if (!s.includes(`export function ${orig}() {`)) throw new Error(`${file}: export not found`);
  s = s.replace(`export function ${orig}() {`, `${imports.join("\n")}\nimport type { ${propsType} } from "./types";\n\nexport function ${name}({ c }: { c: ${propsType} }) {`);
  return s;
}
/** Replace the text literals inside [from, to) in order with the given expressions (asserting the count). */
function literalsIn(src, from, to, exprs, label) {
  if (from > 0) from = src.lastIndexOf("\n", from - 1); // start at a line boundary so the first text node counts
  const part = src.slice(from, to);
  const lits = [...part.matchAll(/(?<=\n\s*)\{"(?:[^"\\]|\\.)+"\}/g)]; // text nodes only: each starts its own line
  if (lits.length !== exprs.length) throw new Error(`${label}: expected ${exprs.length} texts, found ${lits.length}: ${lits.map((m) => m[0]).join(" ")}`);
  let out = "", last = 0;
  lits.forEach((m, i) => { out += part.slice(last, m.index) + `{${exprs[i]}}`; last = m.index + m[0].length; });
  return src.slice(0, from) + out + part.slice(last) + src.slice(to);
}

/* ───────────── Experiences carousel → Today's study plan ───────────── */
{
  let s = derive("experiences.tsx", "NotiaExperiences", "ExperiencesContent", ['import Link from "next/link";'], true);
  // Framer's slideshow arrows move the card row with translateX; same here (instant under reduced motion).
  s = s.replace("export function NotiaExperiences({ c }: { c: ExperiencesContent }) {", `export function NotiaExperiences({ c }: { c: ExperiencesContent }) {
  const slide = (dir: number) => (e: React.MouseEvent<HTMLButtonElement>) => {
    const ul = e.currentTarget.closest("section")?.querySelector("ul") as HTMLUListElement | null;
    if (!ul) return;
    const card = ul.querySelector("a");
    const step = (card?.getBoundingClientRect().width ?? 300) + 16;
    const next = Math.min(Math.max(0, ul.children.length - 1), Math.max(0, Number(ul.dataset.idx ?? 0) + dir));
    ul.dataset.idx = String(next);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    ul.style.transition = still ? "none" : "transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1)";
    ul.style.transform = \`translateX(\${-next * step}px)\`;
  };`);
  s = swap(s, '{"Experiences"}', "{c.heading}");
  s = swap(s, '{"Empowering global enterprises through bespoke neural architectures and autonomous agentic workflows."}', "{c.intro}", { count: 1 });
  let shows = 0;
  for (let from = 0; ; ) {
    const sec = s.indexOf('<section className="framer-slideshow', from);
    if (sec < 0) break;
    const ulOpen = s.indexOf("<ul ", sec);
    const ulBody = s.indexOf(">", ulOpen) + 1;
    const ulClose = s.indexOf("</ul>", ulBody);
    const liStart = s.indexOf("<li ", ulBody);
    const liEnd = s.indexOf("</li>", liStart) + 5;
    let li = s.slice(liStart, liEnd);
    li = literalsIn(li, 0, li.length, ["t.quote", "t.name", "t.role"], "experience card");
    li = li.replace(/href="https:\/\/contra\.com[^"]*"/, "href={t.href}");
    li = li.replace(/<img [^>]*\/>/, '<span className="notia-avatar">{t.avatar}</span>');
    li = li.replace(/<img [^>]*\/>/, '<span className="notia-ticker-text notia-badge">{t.badge}</span>');
    if (/<img /.test(li)) throw new Error("experience card: unexpected extra image");
    li = li.replace("<a className=", "<Link className=").replace(/<\/a>(\s*<\/div>\s*<\/li>)$/, "</Link>$1");
    li = li.replace("<li ", "<li key={i} ");
    const indent = s.slice(s.lastIndexOf("\n", liStart) + 1, liStart);
    s = s.slice(0, ulBody) + `\n${indent}{c.items.map((t, i) => (\n${indent}${li}\n${indent}))}\n` + s.slice(ulClose);
    shows++;
    from = sec + 1;
  }
  if (shows !== 2) throw new Error(`slideshows: expected 2, found ${shows}`);
  s = s.split('disabled={true} aria-label="Previous" tabIndex="0"').join('aria-label="Previous card" tabIndex={0} onClick={slide(-1)}');
  s = s.split('disabled={true} aria-label="Next" tabIndex="0"').join('aria-label="Next card" tabIndex={0} onClick={slide(1)}');
  if (s.includes("disabled={true}")) throw new Error("a slideshow button is still inert");
  s = swap(s, '{"//SPARTAN"}', '{"//NOTIA"}', { count: 1 });
  s = swap(s, '{"We are officially expanding our neural compute clusters to three new global regions, providing sub-50ms inference speeds for our enterprise partners across EMEA, APAC, and North America."}', "{c.news}", { count: 1 });
  write("experiences.tsx", s);
}

/* ───────────── Our Works → deadlines, courses, plant, study tools ───────────── */
{
  let s = derive("works.tsx", "NotiaWorks", "WorksContent", ['import Link from "next/link";', 'import { RevealText } from "./reveal-text";']);
  s = swap(s, '{"Our Works"}', "{c.heading}");
  // Deadline cards: five slots (template projects in this order), each in Desktop and Mobile versions.
  const slots = ["cigna-smart-health-systems", "aetna-health-data-ecosystem", "anthem-neural-care-network", "cvs-smart-supply-chain-hub", "united-ai-security-protocol"];
  let cards = 0;
  for (;;) {
    const a = s.indexOf('<a className="framer-cFRyW');
    if (a < 0) break;
    const hrefM = /href="\.\/project\/([^"]+)"/.exec(s.slice(a, s.indexOf(">", a)));
    const i = slots.indexOf(hrefM?.[1]);
    if (i < 0) throw new Error(`unknown project card ${hrefM?.[1]}`);
    const aEnd = s.indexOf("</a>", a) + 4;
    let card = s.slice(a, aEnd);
    card = literalsIn(card, 0, card.length, [`c.deadlines[${i}].title`, `c.deadlines[${i}].due`, "c.labels[0]", `c.deadlines[${i}].left`, "c.labels[1]", `c.deadlines[${i}].kind`, "c.labels[2]", `c.deadlines[${i}].status`, "c.labels[3]"], `deadline card ${i}`);
    card = card.replace(/href="\.\/project\/[^"]+"/, `href={c.deadlines[${i}].href}`);
    card = card.replace(/<img [^>]*\/>/, `<span className="notia-ticker-text notia-ink-dark">{c.deadlines[${i}].course}</span>`);
    card = card.replace("<a className=", "<Link className=").replace(/<\/a>$/, "</Link>");
    // Wrap the card's grid slot so missing deadlines leave no empty card behind.
    const slot = s.lastIndexOf('-container"', a);
    const slotStart = s.lastIndexOf("<div", slot);
    const slotEnd = closeOf(s, slotStart);
    const inner = s.slice(slotStart, a) + card + s.slice(aEnd, slotEnd);
    s = s.slice(0, slotStart) + `{c.deadlines[${i}] && (\n${inner}\n)}` + s.slice(slotEnd);
    cards++;
  }
  if (cards !== 14) throw new Error(`deadline cards: expected 14, found ${cards}`);
  // Capabilities → My Courses
  s = swap(s, '{"CAPABILITIES"}', '{c.courses.eyebrow ?? "MY COURSES"}', { count: 1 });
  s = swap(s, '{"We bridge the gap between abstract machine learning and practical business utility through bespoke engineering."}', "{c.courses.intro}", { count: 1 });
  s = swap(s, '{"Tailored Intelligence for Modern Enterprises."}', "{c.courses.title}", { count: 1 });
  s = swap(s, '{"Start Build"}', "{c.courses.cta}", { count: 1 });
  s = swap(s, 'href="./contact"', "href={c.courses.href}", { count: 1 });
  s = swap(s, '{"Autonomous Agent Architecture Labs"}', '{c.courses.items[0]?.label ?? ""}', { all: true });
  s = swap(s, '{"Autonomous Agentic Workflows"}', '{c.courses.items[1]?.label ?? ""}', { all: true });
  s = swap(s, '{"Data Pipelines & RAG Systems"}', '{c.courses.items[2]?.label ?? ""}', { all: true });
  s = swap(s, '{"Architecting robust server environments and local LLM integrations to ensure data remains secure and local."}', '{c.courses.items[0]?.summary ?? ""}', { all: true });
  // Each course card becomes a link to that course (same element classes, so the template CSS applies).
  let courseCards = 0;
  for (let from = 0; ; ) {
    const at = s.indexOf('<div className="framer-s5Zje', from);
    if (at < 0) break;
    const end = closeOf(s, at);
    const block = s.slice(at, end);
    const k = ["001", "002", "003"].findIndex((n) => block.includes(`{"${n}"}`));
    if (k < 0) throw new Error("course card without a number");
    const linked = `<Link href={c.courses.items[${k}]?.href ?? "/courses"}` + block.slice(4, block.length - 6) + "</Link>";
    s = s.slice(0, at) + linked + s.slice(end);
    courseCards++;
    from = at + linked.length;
  }
  if (courseCards !== 6) throw new Error(`course cards: expected 6, found ${courseCards}`);
  // Our Vision → the plant growing for the focus course (secondary, at the end of the page)
  s = swap(s, '{"OUR VISION"}', '{"CONSERVATORY"}', { count: 1 });
  s = swap(s, '{"ALEXANDER VACCA"}', "{c.vision.name}", { count: 1 });
  s = swap(s, '{"Founder & Lead Engineer"}', "{c.vision.role}", { count: 1 });
  s = swap(s, '{"By merging technical rigor with intuitive design, we build systems that don\'t just solve problems—they create entirely new opportunities for growth."}', "{c.vision.note}", { count: 1 });
  s = revealize(s, "c.vision.statement", 3);
  const portrait = /<img [^>]*src="\/_ext\/framerusercontent\.com\/images\/jnIpVvHAXWiAGa8gLEmWtRuDwQ__[^"]+"[^>]*\/>/g;
  if ((s.match(portrait) || []).length < 1) throw new Error("portrait not found");
  s = s.replace(portrait, '<div className="notia-plant">{c.vision.plant}</div>');
  // Digital Brain feature grid → study tools
  s = swap(s, '{"ENGINEERING SYSTEMS THAT SCALE WITH YOUR AMBITION. WE LEVERAGE INDUSTRY-LEADING MODELS TO DEPLOY CUSTOM NEURAL SOLUTIONS TAILORED TO YOUR STACK."}', "{c.tools.intro}", { count: 1 });
  s = swap(s, '{"Digital Brain v4.0.2"}', "{c.tools.title}", { all: true });
  s = swap(s, 'href="./digital-brain"', "href={c.tools.href}", { all: true });
  s = swap(s, '{"Semantic vector search for hyper-accurate retrieval"}', "{c.tools.items[0]}", { count: 1 });
  s = swap(s, '{"Unified data lakes for expansive model context."}', "{c.tools.items[1]}", { count: 1 });
  s = swap(s, '{"Token-optimized flows for high speed processing"}', "{c.tools.items[2]}", { count: 1 });
  s = swap(s, '{"Global LLM deployment. Support for 95+ languages."}', "{c.tools.items[3]}", { count: 1 });
  ["ZH", "HI", "ES", "FR", "AR", "BN", "PT", "RU", "EN", "DE"].forEach((code, i) => {
    s = swap(s, `{"${code}"}`, `{c.tools.ticker[${i} % Math.max(1, c.tools.ticker.length)]}`, { all: true });
  });
  write("works.tsx", s);
}

/* ───────────── Pricing → My Courses (tiers = courses, switch = Active / Archived) ───────────── */
{
  let s = derive("pricing.tsx", "NotiaPricing", "PricingContent", ['import Link from "next/link";'], true);
  s = s.replace("export function NotiaPricing({ c }: { c: PricingContent }) {", `export function NotiaPricing({ c }: { c: PricingContent }) {
  const [archived, setArchived] = useState(c.switch.startRight ?? false);
  const tiers = archived ? c.archived : c.active;`);
  s = s.replace('import Link from "next/link";', 'import Link from "next/link";\nimport { useState } from "react";');
  s = swap(s, '{"Pricing"}', "{c.heading}");
  s = swap(s, '{"Flexible intelligence tiers designed to scale alongside your business. No hidden costs, just high-performance results."}', "{c.intro}");
  // Tier cards: positional (each tier has its own classes). Missing tiers are not rendered.
  const names = ["Core", "Growth", "Pro", "Scale"];
  let tiers = 0;
  for (let from = 0; ; ) {
    let at = -1, k = -1;
    names.forEach((n, i) => { const j = s.indexOf(`{"${n}"}`, from); if (j >= 0 && (at < 0 || j < at)) { at = j; k = i; } });
    if (at < 0) break;
    const lit = (n) => s.indexOf(`{"${n}"}`, at + 1);
    const nextAt = Math.min(...names.map(lit).filter((x) => x > 0), s.indexOf('{"Monthly"}', at) > 0 ? s.indexOf('{"Monthly"}', at) : Infinity);
    const t = `tiers[${k}]`;
    s = literalsIn(s, at, nextAt, [`${t}?.name`, `${t}?.figure`, `${t}?.unit`, `${t}?.caption`, `${t}?.summary`, `${t}?.cta`, `${t}?.points[0]`, `${t}?.points[1]`, `${t}?.points[2]`, `${t}?.points[3]`], `tier ${names[k]}`);
    const seg = s.slice(at, nextAt);
    if (!/href="https:\/\/contra\.com[^"]*"/.test(seg)) throw new Error(`tier ${names[k]}: link not found`);
    s = s.slice(0, at) + seg.replace(/href="https:\/\/contra\.com[^"]*"/, `href={${t}?.href ?? "/courses"}`) + s.slice(nextAt);
    tiers++;
    from = at + 1;
  }
  if (tiers !== 12) throw new Error(`tiers: expected 12 (4 per breakpoint × 3), found ${tiers}`);
  // Wrap each tier's grid slot (its -container div) so unused tiers leave no empty card. Work from the end
  // so earlier positions stay valid.
  const nameAt = [...s.matchAll(/\{tiers\[(\d)\]\?\.name\}/g)].map((m) => [m.index, m[1]]).reverse();
  for (const [at, k] of nameAt) {
    const cont = s.lastIndexOf('-container"', at);
    const start = s.lastIndexOf("<div", cont);
    const end = closeOf(s, start);
    s = s.slice(0, start) + `{tiers[${k}] && (\n` + s.slice(start, end) + `\n)}` + s.slice(end);
  }
  // The billing switch → Active / Archived, a real switch.
  s = swap(s, '{"Monthly"}', "{c.switch.left}", { all: true });
  s = swap(s, '{"Annually"}', "{c.switch.right}", { all: true });
  s = swap(s, '{"(Save 20%)"}', "{c.switch.note}", { all: true });
  s = s.split('<div className="framer-1sxmmr7" data-border="true" data-highlight="true" tabIndex="0"').join('<div className="framer-1sxmmr7" data-border="true" data-highlight="true" tabIndex={0} role="switch" aria-checked={archived} aria-label={c.switch.label} onClick={() => setArchived((v) => !v)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setArchived((v) => !v); } }}');
  // knob: the template's other variants move it to left:0 — left = Active, right = Archived
  s = s.split('<div className="framer-jg6i2l" style={{').join('<div className="framer-jg6i2l" style={{ ...(archived ? {} : { left: 0, right: "unset" }), transition: "left 200ms ease, right 200ms ease", ');
  s = swap(s, '{"//SPARTAN"}', '{"//NOTIA"}');
  s = swap(s, '{"We are officially expanding our neural compute clusters to three new global regions, providing sub-50ms inference speeds for our enterprise partners across EMEA, APAC, and North America."}', "{c.news}");
  write("pricing.tsx", s);
}

/* ───────────── FAQ + Insights → course help + where to go next ───────────── */
{
  let s = derive("faq.tsx", "NotiaFaq", "FaqContent", ['import Link from "next/link";', 'import { useState } from "react";'], true);
  s = s.replace("export function NotiaFaq({ c }: { c: FaqContent }) {", `export function NotiaFaq({ c }: { c: FaqContent }) {
  const [open, setOpen] = useState(0);
  const toggle = (k: number) => setOpen((o) => (o === k ? -1 : k));
  const keys = (k: number) => (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(k); } };`);
  s = swap(s, '{"COMMON QUERIES"}', "{c.eyebrow}");
  s = swap(s, '{"Find answers to technical specifications, deployment timelines, and our data security protocols."}', "{c.intro}");
  s = swap(s, '{"Everything you need to know about our AI."}', "{c.title}");
  s = swap(s, '{"Contact Support"}', "{c.cta.label}");
  s = swap(s, 'href="./contact"', "href={c.cta.href}");
  // Accordion rows: each row is the template's Open or Close variant, chosen by state.
  const OPEN = 'data-framer-name="Open"', CLOSE = 'data-framer-name="Close"';
  const compStart = (i) => s.lastIndexOf('<div className="framer-hYikM', i);
  const firstOpen = compStart(s.indexOf(OPEN)), firstClose = compStart(s.indexOf(CLOSE));
  let openTpl = s.slice(firstOpen, closeOf(s, firstOpen)), closeTpl = s.slice(firstClose, closeOf(s, firstClose));
  const rowify = (tpl, isOpen) => {
    let t = literalsIn(tpl, 0, tpl.length, isOpen ? ["c.faq[k]?.q", "c.faq[k]?.a"] : ["c.faq[k]?.q"], isOpen ? "open row" : "closed row");
    t = t.replace('tabIndex="0"', 'tabIndex={0} role="button" aria-expanded={' + (isOpen ? "true" : "false") + '} onClick={() => toggle(k)} onKeyDown={keys(k)}');
    return t;
  };
  openTpl = rowify(openTpl, true);
  closeTpl = rowify(closeTpl, false);
  let rows = 0;
  for (;;) {
    const a = s.indexOf('<div className="framer-hYikM');
    if (a < 0) break;
    const b = closeOf(s, a);
    s = s.slice(0, a) + `@@FAQ_ROW_${rows % 7}@@` + s.slice(b); // placeholders first: the row templates contain the same class
    rows++;
  }
  s = s.replace(/@@FAQ_ROW_(\d)@@/g, (_, k) => `{((k) => (open === k ? (\n${openTpl}\n) : (\n${closeTpl}\n)))(${k})}`);
  if (rows !== 7) throw new Error(`faq rows: expected 7, found ${rows}`);
  // Insights → three onward links
  s = swap(s, '{"Insights"}', "{c.more.heading}");
  s = swap(s, '{"A curated repository of technical frameworks, model benchmarks, and strategic guides for leaders navigating the integration of custom neural architectures."}', "{c.more.intro}");
  s = swap(s, '{"All articles"}', "{c.more.cta.label}");
  s = swap(s, 'href="./articles"', "href={c.more.cta.href}");
  const arts = [
    ["the-sovereign-cloud-why-on-premise-ai-is-the-future-of-data-privacy", "Transformation", "The Sovereign Cloud: Why On-Premise AI is the Future of Data Privacy", "Explore how federated learning and private hosting are allowing firms to innovate without risking security.", "Frank Joel"],
    ["the-architecture-of-autonomy-scaling-ai-within-legacy-frameworks", "Architecture", "The Architecture of Autonomy: Scaling AI Within Legacy Frameworks", "A comprehensive guide on integrating custom machine learning models into complex enterprise environments.", "Damilola Manuel"],
    ["human-centric-automation-designing-ai-that-empowers-your-workforce", "Privacy", "Human-Centric Automation: Designing AI That Empowers Your Workforce", "Why the most successful AI implementations focus on augmenting human talent rather than simply replacing it.", "Deborah Reachie"],
  ];
  arts.forEach(([slug, tag, title, desc, by], i) => {
    s = swap(s, `href="./articles/${slug}"`, `href={c.more.items[${i}].href}`, { all: true });
    s = swap(s, `{${JSON.stringify(tag)}}`, `{c.more.items[${i}].tag}`, { all: true });
    s = swap(s, `{${JSON.stringify(title)}}`, `{c.more.items[${i}].title}`, { all: true });
    s = swap(s, `{${JSON.stringify(desc)}}`, `{c.more.items[${i}].text}`, { all: true });
    s = swap(s, `{${JSON.stringify(by)}}`, `{c.more.items[${i}].where}`, { all: true });
  });
  s = swap(s, '{"Written by"}', '{"Find it in"}', { all: true });
  write("faq.tsx", s);
}

/* ───────────── Process → course header, exam roadmap (steps), upcoming assessments (team) ───────────── */
{
  let s = derive("process.tsx", "NotiaProcess", "ProcessContent", ['import Link from "next/link";', 'import { useState, useTransition } from "react";', 'import { useRouter } from "next/navigation";', 'import { toast } from "sonner";'], true);
  s = s.replace("export function NotiaProcess({ c }: { c: ProcessContent }) {", `export function NotiaProcess({ c }: { c: ProcessContent }) {
  const [active, setActive] = useState(0);
  const [pending, start] = useTransition();
  const router = useRouter();
  const pick = (k: number) => ({ role: "button", tabIndex: 0, "aria-expanded": active === k, onClick: () => setActive(k), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(k); } }, style: { cursor: "pointer" } });
  const build = (e: React.MouseEvent) => {
    if (!c.build.action) return; // plain link
    e.preventDefault();
    start(async () => {
      const r = await c.build.action!();
      if (r.ok) { toast.success("Roadmap updated"); router.refresh(); } else toast.error(r.error ?? "Couldn't build the roadmap");
    });
  };`);
  s = swap(s, '{"OUR PROCESS"}', "{c.eyebrow}");
  s = swap(s, '{"From raw data to refined intelligence. Our iterative deployment cycle."}', "{c.title}");
  // Steps: the template's expanded (u7b82f) and collapsed (17pzoqo) step variants, chosen by state.
  const stepAt = (v) => s.indexOf(`framer-v-${v}"`) >= 0 ? s.lastIndexOf('<div className="framer-AVG0P', s.indexOf(`framer-v-${v}"`)) : -1;
  const e0 = stepAt("u7b82f"), c0 = stepAt("17pzoqo");
  let expTpl = s.slice(e0, closeOf(s, e0)), colTpl = s.slice(c0, closeOf(s, c0));
  expTpl = literalsIn(expTpl, 0, expTpl.length, ["c.steps[k]?.num", "c.steps[k]?.title", "c.steps[k]?.tag", "c.steps[k]?.text"], "expanded step");
  colTpl = literalsIn(colTpl, 0, colTpl.length, ["c.steps[k]?.num", "c.steps[k]?.title"], "collapsed step");
  colTpl = colTpl.replace('<div className="framer-AVG0P', '<div {...pick(k)} className="framer-AVG0P');
  let steps = 0;
  for (;;) {
    const a = s.indexOf('<div className="framer-AVG0P');
    if (a < 0) break;
    const k = steps % 4;
    // wrap the step's slot container so missing milestones leave no empty step
    const slot = s.lastIndexOf("<div", s.lastIndexOf('-container"', a));
    const slotEnd = closeOf(s, slot);
    const b = closeOf(s, a);
    s = s.slice(0, slot) + `@@STEP_OPEN_${k}@@` + s.slice(slot, a) + `@@STEP_${k}@@` + s.slice(b, slotEnd) + "@@STEP_CLOSE@@" + s.slice(slotEnd);
    steps++;
  }
  if (steps !== 8) throw new Error(`steps: expected 8, found ${steps}`);
  s = s.replace(/@@STEP_OPEN_(\d)@@/g, (_, k) => `{c.steps[${k}] && (`).replace(/@@STEP_CLOSE@@/g, ")}");
  s = s.replace(/@@STEP_(\d)@@/g, (_, k) => `{((k) => (active === k ? (\n${expTpl}\n) : (\n${colTpl}\n)))(${k})}`);
  s = swap(s, '{"WE DON\'T JUST SHIP CODE; WE SHIP COMPETITIVE ADVANTAGES. EVERY STEP IS DESIGNED TO ENSURE YOUR AI INFRASTRUCTURE IS FUTURE-PROOF AND SCALABLE."}', "{c.summary}");
  s = swap(s, '{"Build Now"}', "{pending ? \"Building…\" : c.build.label}");
  s = swap(s, 'href="./contact"', 'href={c.build.href} onClick={build} aria-busy={pending}');
  // Team → upcoming assessments
  s = swap(s, '{"We are a collective of engineers, designers, and researchers dedicated to the frontier of AI."}', "{c.team.title}");
  s = swap(s, '{"Bridging the gap between academic research and commercial deployment with precision engineering."}', "{c.team.intro}");
  s = swap(s, '{"Our Story"}', "{c.team.cta.label}");
  s = swap(s, 'href="./about"', "href={c.team.cta.href}");
  const people = [
    ["SARAH JENKINS", "Head of Machine Learning", "Our focus remains on the ethical deployment of large-scale models. We don't just optimize for performance; we ensure every neural architecture we build is interpretable, secure, and ready for enterprise-grade scrutiny."],
    [" MARCUS CHENG", "Principal Design Director", "AI shouldn't feel like a black box. My goal is to design intuitive interfaces that make complex data actionable, ensuring that the human-machine collaboration is seamless, visually stunning, and highly efficient for users."],
    ["ELENA VANCE", "Lead Cognitive Scientist", "We study the cognitive friction between AI output and human decision-making. By applying behavioral science to our agentic workflows, we create tools that naturally align with how your best employees actually think and work."],
    ["DAVID ROSSI", "Infrastructure Architect", "Latency is the enemy of adoption. I architect the backbone of our solutions to ensure that even the most complex RAG systems deliver sub-second responses, maintaining 99.9% uptime across distributed global compute clusters."],
  ];
  let cards = 0;
  for (let from = 0; ; ) {
    const a = s.indexOf('<div className="framer-azibb', from);
    if (a < 0) break;
    const b = closeOf(s, a);
    let card = s.slice(a, b);
    const j = people.findIndex(([n]) => card.includes(`{${JSON.stringify(n)}}`));
    if (j < 0) throw new Error("assessment card: person not found");
    const [n, r, bio] = people[j];
    const it = `c.team.items[${j}]`;
    card = card.split(`{${JSON.stringify(n)}}`).join(`{${it}?.title}`).split(`{${JSON.stringify(r)}}`).join(`{${it}?.meta}`).split(`{${JSON.stringify(bio)}}`).join(`{${it}?.note}`);
    card = card.replace(/href="https:\/\/(?:x\.com|github\.com)[^"]*"/g, `href={${it}?.href ?? "#"} aria-label={${it}?.title}`);
    // portrait photo → the assessment's short label in the same frame (the texture image stays)
    card = card.replace(/<img [^>]*src="\/_ext\/framerusercontent\.com\/images\/(?!ssKw1Uch7OIVz4Suw9U15iwfys)[^"]+"[^>]*\/>/g, `<span className="notia-portrait">{${it}?.badge}</span>`);
    const slot = s.lastIndexOf("<div", s.lastIndexOf('-container"', a));
    const slotEnd = closeOf(s, slot);
    const wrapped = `{${it} && (\n` + s.slice(slot, a) + card + s.slice(b, slotEnd) + "\n)}";
    s = s.slice(0, slot) + wrapped + s.slice(slotEnd);
    cards++;
    from = slot + wrapped.length;
  }
  if (cards !== 8) throw new Error(`assessment cards: expected 8, found ${cards}`);
  if (/x\.com\/sirdelani|github\.com/.test(s)) throw new Error("template social links left");
  write("process.tsx", s);
}

/* ───────────── FAQ → general accordion (any number of rows, any content in the open row) ───────────── */
{
  let s = derive("faq.tsx", "NotiaFaq", "AccordionContent", ['import Link from "next/link";', 'import { useState } from "react";'], true).replace("export function NotiaFaq(", "export function NotiaAccordion(");
  s = s.replace("export function NotiaAccordion({ c }: { c: AccordionContent }) {", `export function NotiaAccordion({ c }: { c: AccordionContent }) {
  const [open, setOpen] = useState(c.initialOpen ?? 0);
  const toggle = (k: number) => setOpen((o) => (o === k ? -1 : k));
  const keys = (k: number) => (e: React.KeyboardEvent) => { if (e.target !== e.currentTarget) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(k); } };`);
  s = swap(s, '{"COMMON QUERIES"}', "{c.eyebrow}");
  s = swap(s, '{"Find answers to technical specifications, deployment timelines, and our data security protocols."}', "{c.intro}");
  s = swap(s, '{"Everything you need to know about our AI."}', "{c.title}");
  s = swap(s, '{"Contact Support"}', "{c.cta.label}");
  s = swap(s, 'href="./contact"', "href={c.cta.href}");
  const compStart = (i) => s.lastIndexOf('<div className="framer-hYikM', i);
  const fo = compStart(s.indexOf('data-framer-name="Open"')), fc = compStart(s.indexOf('data-framer-name="Close"'));
  let openTpl = s.slice(fo, closeOf(s, fo)), closeTpl = s.slice(fc, closeOf(s, fc));
  openTpl = literalsIn(openTpl, 0, openTpl.length, ["c.rows[k]?.q", "c.rows[k]?.a"], "accordion open row");
  closeTpl = literalsIn(closeTpl, 0, closeTpl.length, ["c.rows[k]?.q"], "accordion closed row");
  // The open row's answer paragraph can be replaced by any content (row.body).
  const pAt = openTpl.indexOf('<p className="framer-text framer-styles-preset-ull0yy"');
  const pEnd = openTpl.indexOf("</p>", pAt) + 4;
  openTpl = openTpl.slice(0, pAt) + `{c.rows[k]?.body ?? (\n${openTpl.slice(pAt, pEnd)}\n)}` + openTpl.slice(pEnd);
  // only the row's header toggles it, so controls inside the open row work normally
  const header = (tpl, expanded) => tpl.replace('<div className="framer-176g870">', `<div className="framer-176g870" role="button" tabIndex={0} aria-expanded={${expanded}} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{ cursor: "pointer" }}>`).replace('tabIndex="0"', "");
  openTpl = header(openTpl, true);
  closeTpl = header(closeTpl, false);
  const first = s.indexOf('<div className="framer-hqme98-container">');
  const lastStart = s.indexOf('<div className="framer-3dksz-container">');
  if (first < 0 || lastStart < 0) throw new Error("accordion rows not found");
  const end = closeOf(s, lastStart);
  s = s.slice(0, first) + `{c.rows.map((row, k) => (\n<div key={k} className="framer-6gbuax-container">\n{open === k ? (\n${openTpl}\n) : (\n${closeTpl}\n)}\n</div>\n))}` + s.slice(end);
  if (s.includes('className="framer-hYikM') && (s.match(/className="framer-hYikM/g) || []).length !== 2) throw new Error("accordion: leftover rows");
  s = swap(s, '{"Insights"}', "{c.more.heading}");
  s = swap(s, '{"A curated repository of technical frameworks, model benchmarks, and strategic guides for leaders navigating the integration of custom neural architectures."}', "{c.more.intro}");
  s = swap(s, '{"All articles"}', "{c.more.cta.label}");
  s = swap(s, 'href="./articles"', "href={c.more.cta.href}");
  const arts = [
    ["the-sovereign-cloud-why-on-premise-ai-is-the-future-of-data-privacy", "Transformation", "The Sovereign Cloud: Why On-Premise AI is the Future of Data Privacy", "Explore how federated learning and private hosting are allowing firms to innovate without risking security.", "Frank Joel"],
    ["the-architecture-of-autonomy-scaling-ai-within-legacy-frameworks", "Architecture", "The Architecture of Autonomy: Scaling AI Within Legacy Frameworks", "A comprehensive guide on integrating custom machine learning models into complex enterprise environments.", "Damilola Manuel"],
    ["human-centric-automation-designing-ai-that-empowers-your-workforce", "Privacy", "Human-Centric Automation: Designing AI That Empowers Your Workforce", "Why the most successful AI implementations focus on augmenting human talent rather than simply replacing it.", "Deborah Reachie"],
  ];
  arts.forEach(([slug, tag, title, desc, by], i) => {
    s = swap(s, `href="./articles/${slug}"`, `href={c.more.items[${i}].href}`, { all: true });
    s = swap(s, `{${JSON.stringify(tag)}}`, `{c.more.items[${i}].tag}`, { all: true });
    s = swap(s, `{${JSON.stringify(title)}}`, `{c.more.items[${i}].title}`, { all: true });
    s = swap(s, `{${JSON.stringify(desc)}}`, `{c.more.items[${i}].text}`, { all: true });
    s = swap(s, `{${JSON.stringify(by)}}`, `{c.more.items[${i}].where}`, { all: true });
  });
  s = swap(s, '{"Written by"}', '{"Find it in"}', { all: true });
  write("accordion.tsx", s);
}

console.log("src/notia: shell, hero, statement, experiences, works, pricing, faq, process, accordion");
