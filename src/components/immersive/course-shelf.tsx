import Link from "next/link";

/**
 * The Library's shelf: each course is a bound volume. Pure CSS 3D (no scroll
 * hijacking); hover or focus pulls a book out to show its cover.
 * Inspired by the supplied 3D book carousel, rebuilt to sit inside a page.
 */
const BINDINGS: Record<string, { cover: string; spine: string; foil: string }> = {
  sage: { cover: "#2f4a3a", spine: "#243a2d", foil: "#d9c58a" },
  mauve: { cover: "#4a2f38", spine: "#38232a", foil: "#e3c9a0" },
  gold: { cover: "#5a4526", spine: "#44341c", foil: "#f0dca6" },
  forest: { cover: "#22382c", spine: "#192a21", foil: "#cdbb86" },
};

export function CourseShelf({ books }: { books: { id: string; code: string; title: string; color: string; topics: number; evidenced: number; strong: number }[] }) {
  return (
    <div className="immersive-only">
      <ul className="flex flex-wrap items-end justify-center gap-5 px-2 pt-8 sm:gap-8" style={{ perspective: "1400px" }}>
        {books.map((b, i) => {
          const c = BINDINGS[b.color] ?? BINDINGS.sage;
          return (
            <li key={b.id}>
              <Link
                href={`/courses/${b.id}`}
                aria-label={`${b.code}: ${b.title}. ${b.topics} topics, ${b.evidenced} with evidence.`}
                className="group relative block h-56 w-36 outline-none sm:h-60 sm:w-40 [transform-style:preserve-3d] transition-transform duration-500 hover:[transform:rotateY(-24deg)_translateY(-10px)] focus-visible:[transform:rotateY(-24deg)_translateY(-10px)]"
                style={{ transform: `rotateY(${[-8, 0, 8][i % 3]}deg)` }}
              >
                {/* cover */}
                <span className="absolute inset-0 flex flex-col justify-between rounded-r-md rounded-l-sm p-4 shadow-[8px_14px_30px_rgb(0_0_0/0.55)]" style={{ background: `linear-gradient(100deg, ${c.spine} 0 9%, ${c.cover} 9% 100%)`, color: c.foil }}>
                  <span className="absolute inset-y-0 left-[9%] w-px bg-black/40" />
                  <span className="absolute inset-2 rounded-sm border border-current opacity-35" />
                  <span className="relative pl-3">
                    <span className="block text-[10px] uppercase tracking-[0.3em] opacity-80">Volume {["I", "II", "III", "IV", "V", "VI"][i] ?? i + 1}</span>
                    <span className="mt-2 block font-[family-name:var(--font-display)] text-2xl leading-tight">{b.code}</span>
                    <span className="mt-1 block font-[family-name:var(--font-display)] text-sm italic leading-snug opacity-90">{b.title}</span>
                  </span>
                  <span className="relative pl-3 text-[11px] leading-relaxed opacity-85">
                    <span className="block text-center text-base" aria-hidden>
                      ❦
                    </span>
                    {b.topics} topics · {b.evidenced} with evidence
                    <span className="block">{b.strong} proficient or secure</span>
                  </span>
                </span>
                {/* page block */}
                <span className="absolute inset-y-1 right-0 w-3 origin-right rounded-r-sm bg-[repeating-linear-gradient(90deg,#e8dfc8_0_1px,#cfc5ab_1px_2px)] [transform:rotateY(90deg)]" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mx-auto mt-0 h-4 max-w-3xl rounded-sm bg-gradient-to-b from-[#3d2815] to-[#1c120a] shadow-[0_10px_24px_rgb(0_0_0/0.6)]" aria-hidden />
      <p className="mt-3 text-center text-xs text-muted-foreground">Choose a volume to open its syllabus.</p>
    </div>
  );
}
