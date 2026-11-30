"use client";

import Link from "next/link";

/** Quiet utility footer: navigation stays in the main menu. */
export function NotiaFooter({ quiet = false }: { quiet?: boolean }) {
  return <footer className="notia-simple-footer">
    <div><strong>Notia</strong><span>Your study space.</span></div>
    <nav aria-label="Footer"><Link href="/settings/connections">ChatGPT connection</Link><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: quiet ? "instant" : "smooth" })}>Back to top</button></nav>
  </footer>;
}
