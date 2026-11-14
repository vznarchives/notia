"use client";

import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";

/**
 * The supplied halftone wordmark footer, branded Notia. It sits inside the template's own
 * fixed footer container, so the template's reveal-on-scroll behaviour is unchanged.
 * Fonts are the template's (registered by spartan.css), colours are the template's dark tokens.
 */
export function NotiaFooter({ quiet = false }: { quiet?: boolean }) {
  return (
    // The template's reveal spacer (framer-uug7ug) uncovers at most the bottom 86vh of this 100vh fixed container;
    // pages ending in a tall dark section uncover a little less, so the footer content starts 24vh down.
    <div style={{ width: "100%", height: "100%", paddingTop: "24vh", boxSizing: "border-box", background: "rgb(26, 26, 26)" }}>
      <HalftoneWordmarkFooter
        wordmark="notia"
        label="Notia"
        meta="A calm study companion · Concordia Engineering"
        height="76vh"
        crop={0.2}
        grain={0.35}
        interactive={!quiet}
        fontFamily='"Inter Display", "Inter", sans-serif'
        fontWeight={600}
        monoFamily='"Geist Mono", ui-monospace, monospace'
        palette={{ background: "rgb(26, 26, 26)", ink: "rgb(255, 255, 255)", warm: "rgb(143, 165, 138)" }}
        columns={[
          { title: "Study", links: [{ label: "Dashboard", href: "/" }, { label: "Study Plan", href: "/plan" }, { label: "Focus session", href: "/focus" }] },
          { title: "Learn", links: [{ label: "My Courses", href: "/courses" }, { label: "Learning Progress", href: "/progress" }, { label: "Practice exams", href: "/practice" }, { label: "Mistake journal", href: "/archive" }] },
          { title: "Notia", links: [{ label: "Grades", href: "/grades" }, { label: "Conservatory", href: "/greenhouse" }, { label: "Settings", href: "/settings" }] },
        ]}
      />
    </div>
  );
}
