/** Content slots for Notia's pages built on the Spartan template. */
export interface NotiaNavItem {
  label: string;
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
  /** the outlined feature card (template: "Digital Brain") */
  card: { title: string; meta: string; href: string };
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
