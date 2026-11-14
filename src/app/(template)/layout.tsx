import "@/template/spartan.css";
import "@/template/isolation.css";
import { SvgSprite } from "@/template/sprite";

/** Pages built directly on the Spartan template markup. The template's own CSS loads here, unchanged. */
export default function TemplateLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div id="main" className="spartan">
        {children}
      </div>
      <SvgSprite />
    </>
  );
}
