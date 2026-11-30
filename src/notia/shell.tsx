/* eslint-disable */
// @ts-nocheck -- derived from the verbatim template port (src/template/shell.tsx); only content is swapped. Regenerate with scripts/template/notia-content.mjs.
import { AppNavigation } from "./app-navigation";
import type { NotiaNavItem } from "./types";

export function NotiaShell({ children, footer, nav, secondary = [], cta, menuOpen = false, onMenu }: { children?: React.ReactNode; footer?: React.ReactNode; nav: NotiaNavItem[]; secondary?: NotiaNavItem[]; cta: { label: React.ReactNode; href: string }; menuOpen?: boolean; onMenu?: () => void }) {
  return (
    <div className="framer-Z8hVM framer-u3qn7x" data-layout-template="true" style={{"minHeight":"100vh","width":"auto"}}>
      <div className="framer-1g21kgg-container">
        <div style={{"position":"absolute","inset":"0","overflow":"hidden"}}>
          <div style={{"opacity":"1","position":"absolute","inset":"0","zIndex":"1","maskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 1) 12.5%, rgba(0, 0, 0, 1) 25%, rgba(0, 0, 0, 0) 37.5%)","WebkitMaskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 1) 12.5%, rgba(0, 0, 0, 1) 25%, rgba(0, 0, 0, 0) 37.5%)","borderRadius":"0px","pointerEvents":"none","backdropFilter":"blur(0.0390625px)"}} />
          <div style={{"opacity":"1","position":"absolute","inset":"0","zIndex":"2","maskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 12.5%, rgba(0, 0, 0, 1) 25%, rgba(0, 0, 0, 1) 37.5%, rgba(0, 0, 0, 0) 50%)","WebkitMaskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 12.5%, rgba(0, 0, 0, 1) 25%, rgba(0, 0, 0, 1) 37.5%, rgba(0, 0, 0, 0) 50%)","borderRadius":"0px","pointerEvents":"none","backdropFilter":"blur(0.078125px)"}} />
          <div style={{"opacity":"1","position":"absolute","inset":"0","zIndex":"3","maskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 25%, rgba(0, 0, 0, 1) 37.5%, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 0) 62.5%)","WebkitMaskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 25%, rgba(0, 0, 0, 1) 37.5%, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 0) 62.5%)","borderRadius":"0px","pointerEvents":"none","backdropFilter":"blur(0.15625px)"}} />
          <div style={{"opacity":"1","position":"absolute","inset":"0","zIndex":"4","maskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 37.5%, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 1) 62.5%, rgba(0, 0, 0, 0) 75%)","WebkitMaskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 37.5%, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 1) 62.5%, rgba(0, 0, 0, 0) 75%)","borderRadius":"0px","pointerEvents":"none","backdropFilter":"blur(0.3125px)"}} />
          <div style={{"opacity":"1","position":"absolute","inset":"0","zIndex":"5","maskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 62.5%, rgba(0, 0, 0, 1) 75%, rgba(0, 0, 0, 0) 87.5%)","WebkitMaskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 62.5%, rgba(0, 0, 0, 1) 75%, rgba(0, 0, 0, 0) 87.5%)","borderRadius":"0px","pointerEvents":"none","backdropFilter":"blur(0.625px)"}} />
          <div style={{"opacity":"1","position":"absolute","inset":"0","zIndex":"6","maskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 62.5%, rgba(0, 0, 0, 1) 75%, rgba(0, 0, 0, 1) 87.5%, rgba(0, 0, 0, 0) 100%)","WebkitMaskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 62.5%, rgba(0, 0, 0, 1) 75%, rgba(0, 0, 0, 1) 87.5%, rgba(0, 0, 0, 0) 100%)","borderRadius":"0px","pointerEvents":"none","backdropFilter":"blur(1.25px)"}} />
          <div style={{"opacity":"1","position":"absolute","inset":"0","zIndex":"7","maskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 1) 87.5%, rgba(0, 0, 0, 1) 100%)","WebkitMaskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 1) 87.5%, rgba(0, 0, 0, 1) 100%)","borderRadius":"0px","pointerEvents":"none","backdropFilter":"blur(2.5px)"}} />
          <div style={{"opacity":"1","position":"absolute","inset":"0","zIndex":"8","maskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 87.5%, rgba(0, 0, 0, 1) 100%)","WebkitMaskImage":"linear-gradient(to top, rgba(0, 0, 0, 0) 87.5%, rgba(0, 0, 0, 1) 100%)","borderRadius":"0px","pointerEvents":"none","backdropFilter":"blur(5px)"}} />
        </div>
      </div>
      <div data-framer-root="" className="framer-e1K44 framer-7XoMN framer-jAxV0 framer-PrkU3 framer-IWlkI framer-b2MlG framer-AgHK2 framer-NLzyp framer-go6t0 framer-4sYUk framer-8UAai framer-PrPno framer-lyRtL framer-72rtr7" style={{"minHeight":"100vh","width":"auto","display":"contents"}}>
        {children}
      </div>
      <div id="overlay" />
      <div className="framer-5yo3s5" />
      <div className="framer-no1ell-container">
        {footer}
      </div>
      <AppNavigation nav={nav} secondary={secondary} cta={cta} menuOpen={menuOpen} onMenu={onMenu}/>
    </div>
  );
}
