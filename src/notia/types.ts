import type React from "react";

/** Content slots for Notia's pages built on the Spartan template. */
export interface NotiaNavItem {
  /** text, or long/short spans chosen by width (see .nl-long / .nl-short in notia.css) */
  label: React.ReactNode;
  href: string;
  active?: boolean;
}

export interface HeroContent {
  /** grey first line of the headline, e.g. "Good morning, Nadia." */
  lead: string;
  /** dark second line */
  title: string;
  lede: string;
  cta: { label: string; href: string };
  /** the outlined feature card with the template's video (template: "Digital Brain"); omitted on the Dashboard */
  card?: { title: string; meta: string; href: string };
  /** the proof line above the ticker */
  proof: string;
  /** five ticker entries in place of the template's client logos */
  ticker: string[];
}

export interface StatementContent {
  /** the scroll-reveal sentence */
  statement: string;
  intro: string;
  /** dark card: big figure + caption (template: $45M) */
  big: { value: string; label: string };
  /** dashed card: figure + label (template: 15,400 active agents) */
  people: { value: string; label: string };
  /** small grey card (template: 5x) */
  small: { value: string; label: string };
  /** dial card (template: Inference speed) */
  dial: { title: string; label: string };
  /** quote card (template: testimonial) */
  quote: { text: string; by: string; badge: string };
  /** running line after //NOTIA */
  news: string;
}

export interface ExperiencesContent {
  heading: string;
  intro: string;
  /** cards in the template's testimonial carousel */
  items: { quote: string; name: string; role: string; href: string; avatar: React.ReactNode; badge: string }[];
  news: string;
}

export interface WorksContent {
  heading: string;
  /** the four figure labels on every card (template: Funds raised, Social growth, ATH ROI, Partnerships) */
  labels: [string, string, string, string];
  /** up to five cards; a missing entry hides that card */
  deadlines: ({ title: string; course: string; due: string; left: string; kind: string; status: string; href: string } | undefined)[];
  courses: { eyebrow?: string; intro: string; title: string; cta: string; href: string; items: { label: string; summary: string; href: string }[] };
  vision: { name: string; role: string; note: string; statement: string; plant: React.ReactNode };
  tools: { intro: string; title: string; href: string; items: [string, string, string, string]; ticker: string[] };
}

export interface PricingTier {
  name: string;
  figure: string;
  unit: string;
  caption: string;
  summary: string;
  cta: string;
  href: string;
  points: [string, string, string, string];
}

export interface PricingContent {
  heading: string;
  intro: string;
  /** the template's two-state switch: left state shows `active`, right state shows `archived` */
  switch: { left: string; right: string; note: string; label: string; startRight?: boolean };
  /** up to four cards for each state of the switch */
  active: (PricingTier | undefined)[];
  archived: (PricingTier | undefined)[];
  news: string;
}

export interface FaqContent {
  eyebrow: string;
  intro: string;
  title: string;
  cta: { label: string; href: string };
  /** seven questions; the first starts open */
  faq: { q: string; a: string }[];
  more: {
    heading: string;
    intro: string;
    cta: { label: string; href: string };
    items: { href: string; tag: string; title: string; text: string; where: string }[];
  };
}

export interface ProcessContent {
  eyebrow: string;
  title: string;
  /** up to four roadmap milestones; the first is open */
  steps: ({ num: string; title: string; tag: string; text: string } | undefined)[];
  summary: string;
  /** the template's "Build Now" button: a server action (roadmap) or a plain link */
  build: { label: string; href: string; action?: () => Promise<{ ok: boolean; error?: string }> };
  team: {
    title: string;
    intro: string;
    cta: { label: string; href: string };
    items: ({ title: string; meta: string; note: string; badge: string; href: string } | undefined)[];
  };
}

export interface AccordionContent {
  eyebrow: string;
  intro: string;
  title: string;
  cta: { label: string; href: string };
  /** any number of rows; `body` replaces the answer text in the open row */
  rows: { q: string; a?: string; body?: React.ReactNode }[];
  initialOpen?: number;
  more: {
    heading: string;
    intro: string;
    cta: { label: string; href: string };
    items: { href: string; tag: string; title: string; text: string; where: string }[];
  };
}
