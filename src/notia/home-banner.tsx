import Image from "next/image";
import Link from "next/link";
import type { HeroContent } from "./types";

/** The existing home artwork and content, using the shared readable type and button style. */
export function HomeBanner({c}: {c: HeroContent}) {
  return <section className="notia-home-banner" aria-labelledby="home-title">
    <Image src="/_ext/framerusercontent.com/images/PXNhr4LbXoJRWLAHfzNTYjvdR5Y__7cf4b857.png" alt="" fill priority sizes="(max-width: 700px) 100vw, 1280px" className="notia-home-art" />
    <div className="notia-home-banner-copy"><p>{c.lead}</p><h1 id="home-title">{c.title}</h1><Link href={c.cta.href} className="notia-primary-action">{c.cta.label}</Link><Link href="/ai-study" className="notia-home-ai-link">Start practising →</Link></div>
    <div className="notia-home-banner-proof"><p>{c.proof}</p><ul aria-label="Upcoming exams">{c.ticker.filter(Boolean).map(text=><li key={text}>{text}</li>)}</ul></div>
  </section>;
}
