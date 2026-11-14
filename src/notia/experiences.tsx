/* eslint-disable */
// @ts-nocheck -- derived from the verbatim template port (src/template/experiences.tsx); only content is swapped. Regenerate with scripts/template/notia-content.mjs.
"use client";
import Link from "next/link";
import type { ExperiencesContent } from "./types";

export function NotiaExperiences({ c }: { c: ExperiencesContent }) {
  const slide = (dir: number) => (e: React.MouseEvent<HTMLButtonElement>) => {
    const ul = e.currentTarget.closest("section")?.querySelector("ul") as HTMLUListElement | null;
    if (!ul) return;
    const card = ul.querySelector("a");
    const step = (card?.getBoundingClientRect().width ?? 300) + 16;
    const next = Math.min(Math.max(0, ul.children.length - 1), Math.max(0, Number(ul.dataset.idx ?? 0) + dir));
    ul.dataset.idx = String(next);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    ul.style.transition = still ? "none" : "transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1)";
    ul.style.transform = `translateX(${-next * step}px)`;
  };
  return (
    <section className="framer-1t99cj0" id="test-2">
      <div className="framer-15yf3gd">
        <div className="framer-593lmx">
          <div className="framer-v83ca8" style={{"display":"flex","position":"relative"}}>
            <ul style={{"display":"flex","position":"relative","listStyleType":"none","padding":"0","margin":"0","justifyContent":"flex-start","flexDirection":"row","gap":"60px","opacity":"1","alignItems":"center","width":"100%","height":"100%","maxHeight":"100%","maxWidth":"100%","transform":"translateX(-60px)"}}>
              <li className="ticker-item" aria-hidden="false" aria-posinset="1" aria-setsize="2" style={{"flexGrow":"0","flexShrink":"0","position":"relative","height":"fit-content","width":"fit-content","transform":"none"}}>
                <div className="framer-1s36nlr" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                  <h2 className="framer-text framer-styles-preset-1e3vt5c" data-styles-preset="makBFYxe8" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                    {c.heading}
                  </h2>
                </div>
              </li>
              <li className="ticker-item" aria-hidden="false" aria-posinset="2" aria-setsize="2" style={{"flexGrow":"0","flexShrink":"0","position":"relative","height":"fit-content","width":"fit-content","transform":"none"}}>
                <div className="framer-1lw733g" style={{"opacity":"1","transform":"none"}}>
                  <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-1twnf5s" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                    <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                      <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                        <use href="#svg872347806_1307" />
                      </svg>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
          {" "}
          <div className="framer-jzx5hc">
            <div className="framer-19dozga hidden-aak1h0 hidden-1gwjcs2" />
            <div className="framer-pcd434" data-framer-name="Experiences Description">
              <div className="framer-zbll4y" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                  {c.intro}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="framer-14qwybz">
        <div className="framer-oo5om8">
          <div className="framer-kf4upb hidden-aak1h0 hidden-1gwjcs2" />
          <div className="framer-1ymhn2c">
            <div className="framer-vefa9h-container hidden-1gwjcs2">
              <section className="framer-slideshow framer-slideshow-axis-x" style={{"display":"flex","flexDirection":"row","width":"100%","height":"100%","maxWidth":"100%","maxHeight":"100%","placeItems":"center","margin":"0","padding":"0px","listStyleType":"none","textIndent":"none","userSelect":"none"}}>
                <div style={{"width":"100%","height":"100%","margin":"0","padding":"inherit","position":"absolute","inset":"0","overflow":"visible","borderRadius":"0","userSelect":"none","perspective":"1200px"}}>
                  <ul style={{"display":"flex","flexDirection":"row","width":"100%","height":"100%","maxWidth":"100%","maxHeight":"100%","placeItems":"center","margin":"0","padding":"0","listStyleType":"none","textIndent":"none","gap":"16px","transform":"translateX(calc(var(--framer-dir-multiplier, -1) * (0% + 0px)))","cursor":"auto","userSelect":"none"}}>
                    {c.items.map((t, i) => (
                    <li key={i} style={{"display":"contents"}}>
                      <div className="framer-110s495-container" style={{"flexShrink":"0","userSelect":"none","width":"100%","height":"100%"}}>
                        <Link className="framer-8N9ef framer-uc2I5 framer-rOx4e framer-4sYUk framer-1si8yw2 framer-v-1si8yw2 framer-1su1sda" data-framer-name="Desktop" href={t.href} target="_blank" style={{"backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))","height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1wg3ekl" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(26, 26, 26, 0.1))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                            <div className="framer-niawy8" style={{"borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                                <span className="notia-avatar">{t.avatar}</span>
                              </div>
                            </div>
                            <div className="framer-j385ju" data-framer-name="Frame 2121451350" style={{"filter":"invert(1)","WebkitFilter":"invert(1)","opacity":"0.67"}}>
                              <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                                <span className="notia-ticker-text notia-badge">{t.badge}</span>
                              </div>
                            </div>
                          </div>
                          <div className="framer-1voztvk">
                            <div className="framer-1jt1iyk" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1p6n010" data-styles-preset="SevRjzC2Z" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                {t.quote}
                              </p>
                            </div>
                            <svg className="framer-ScJvX framer-1inlqak" role="presentation" viewBox="0 0 24 24" style={{"--1ww558a":"1","--4rxgx6":"var(--token-9087304d-dc78-44e9-8bf8-71fff2eb7ef1, rgba(26, 26, 26, 0.2))","transform":"translateY(-50%)"}}>
                              <use href="#464910353" />
                            </svg>
                          </div>
                          <div className="framer-k5xxw6">
                            <div className="framer-pg03wo" style={{"backgroundColor":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(26, 26, 26, 0.1))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                            <div className="framer-xkuxav">
                              <div className="framer-2rrsdc" data-framer-appear-id="2rrsdc" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                                <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                  {t.name}
                                </h5>
                              </div>
                              <div className="framer-11ns2oi" data-framer-appear-id="11ns2oi" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-12bdb585-eb60-40ed-9a8e-f96b7019ea83, rgba(26, 26, 26, 0.7))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-12bdb585-eb60-40ed-9a8e-f96b7019ea83, rgba(26, 26, 26, 0.7)))"}}>
                                  {t.role}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="framer-7dn2kd" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","opacity":"0"}} />
                        </Link>
                      </div>
                    </li>
                    ))}
</ul>
                </div>
                <fieldset style={{"display":"flex","justifyContent":"space-between","alignItems":"center","position":"absolute","pointerEvents":"none","userSelect":"none","top":"0","left":"0","right":"0","bottom":"0","border":"0","padding":"0","margin":"0"}} aria-label="Slideshow pagination controls" className="framer--slideshow-controls">
                  <div style={{"position":"absolute","display":"flex","flexDirection":"row","justifyContent":"center","gap":"10px","opacity":"1","alignItems":"center","inset":"20px","top":"-85px","left":"0","right":"unset","bottom":"unset"}}>
                    <button type="button" aria-label="Previous card" tabIndex={0} onClick={slide(-1)} style={{"border":"none","display":"block","placeContent":"center","placeItems":"center","overflow":"hidden","background":"transparent","cursor":"pointer","margin":"0","padding":"0","backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","width":"40px","height":"40px","borderRadius":"40px","pointerEvents":"auto","transform":"none"}}>
                      <img decoding="async" width="40" height="40" src="/_ext/framerusercontent.com/images/6tTbkXggWgQCAJ4DO2QEdXXmgM__ae77da47.svg" alt="Back Arrow" />
                    </button>
                    <button type="button" aria-label="Next card" tabIndex={0} onClick={slide(1)} style={{"border":"none","display":"block","placeContent":"center","placeItems":"center","overflow":"hidden","background":"transparent","cursor":"pointer","margin":"0","padding":"0","backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","width":"40px","height":"40px","borderRadius":"40px","pointerEvents":"auto","transform":"none"}}>
                      <img decoding="async" width="40" height="40" src="/_ext/framerusercontent.com/images/11KSGbIZoRSg4pjdnUoif6MKHI__1a440378.svg" alt="Next Arrow" />
                    </button>
                  </div>
                </fieldset>
              </section>
            </div>
            <div className="framer-qgjv11-container hidden-72rtr7 hidden-aak1h0">
              <section className="framer-slideshow framer-slideshow-axis-x" style={{"display":"flex","flexDirection":"row","width":"100%","height":"100%","maxWidth":"100%","maxHeight":"100%","placeItems":"center","margin":"0","padding":"0px","listStyleType":"none","textIndent":"none","userSelect":"none"}}>
                <div style={{"width":"100%","height":"100%","margin":"0","padding":"inherit","position":"absolute","inset":"0","overflow":"visible","borderRadius":"0","userSelect":"none","perspective":"1200px"}}>
                  <ul style={{"display":"flex","flexDirection":"row","width":"100%","height":"100%","maxWidth":"100%","maxHeight":"100%","placeItems":"center","margin":"0","padding":"0","listStyleType":"none","textIndent":"none","gap":"16px","transform":"translateX(calc(var(--framer-dir-multiplier, -1) * (0% + 0px)))","cursor":"auto","userSelect":"none"}}>
                    {c.items.map((t, i) => (
                    <li key={i} style={{"display":"contents"}}>
                      <div className="framer-1ohck6w-container" style={{"flexShrink":"0","userSelect":"none","width":"100%","height":"100%"}}>
                        <Link className="framer-8N9ef framer-uc2I5 framer-rOx4e framer-4sYUk framer-1si8yw2 framer-v-j10ryr framer-1su1sda" data-framer-name="Mobile" href={t.href} target="_blank" style={{"backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))","height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1wg3ekl" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(26, 26, 26, 0.1))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                            <div className="framer-niawy8" style={{"borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                                <span className="notia-avatar">{t.avatar}</span>
                              </div>
                            </div>
                            <div className="framer-j385ju" data-framer-name="Frame 2121451350" style={{"filter":"invert(1)","WebkitFilter":"invert(1)","opacity":"0.67"}}>
                              <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                                <span className="notia-ticker-text notia-badge">{t.badge}</span>
                              </div>
                            </div>
                          </div>
                          <div className="framer-1voztvk">
                            <div className="framer-1jt1iyk" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1p6n010" data-styles-preset="SevRjzC2Z" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                {t.quote}
                              </p>
                            </div>
                            <svg className="framer-ScJvX framer-1inlqak" role="presentation" viewBox="0 0 24 24" style={{"--1ww558a":"1","--4rxgx6":"var(--token-9087304d-dc78-44e9-8bf8-71fff2eb7ef1, rgba(26, 26, 26, 0.2))","transform":"translateY(-50%)"}}>
                              <use href="#464910353" />
                            </svg>
                          </div>
                          <div className="framer-k5xxw6">
                            <div className="framer-pg03wo" style={{"backgroundColor":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(26, 26, 26, 0.1))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                            <div className="framer-xkuxav">
                              <div className="framer-2rrsdc" data-framer-appear-id="2rrsdc" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                                <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                  {t.name}
                                </h5>
                              </div>
                              <div className="framer-11ns2oi" data-framer-appear-id="11ns2oi" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-12bdb585-eb60-40ed-9a8e-f96b7019ea83, rgba(26, 26, 26, 0.7))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-12bdb585-eb60-40ed-9a8e-f96b7019ea83, rgba(26, 26, 26, 0.7)))"}}>
                                  {t.role}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="framer-7dn2kd" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","opacity":"0"}} />
                        </Link>
                      </div>
                    </li>
                    ))}
</ul>
                </div>
                <fieldset style={{"display":"flex","justifyContent":"space-between","alignItems":"center","position":"absolute","pointerEvents":"none","userSelect":"none","top":"0","left":"0","right":"0","bottom":"0","border":"0","padding":"0","margin":"0"}} aria-label="Slideshow pagination controls" className="framer--slideshow-controls">
                  <div style={{"position":"absolute","display":"flex","flexDirection":"row","justifyContent":"center","gap":"10px","opacity":"1","alignItems":"center","inset":"20px","top":"-85px","left":"0","right":"unset","bottom":"unset"}}>
                    <button type="button" aria-label="Previous card" tabIndex={0} onClick={slide(-1)} style={{"border":"none","display":"block","placeContent":"center","placeItems":"center","overflow":"hidden","background":"transparent","cursor":"pointer","margin":"0","padding":"0","backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","width":"40px","height":"40px","borderRadius":"40px","pointerEvents":"auto","transform":"none"}}>
                      <img decoding="async" width="40" height="40" src="/_ext/framerusercontent.com/images/6tTbkXggWgQCAJ4DO2QEdXXmgM__ae77da47.svg" alt="Back Arrow" />
                    </button>
                    <button type="button" aria-label="Next card" tabIndex={0} onClick={slide(1)} style={{"border":"none","display":"block","placeContent":"center","placeItems":"center","overflow":"hidden","background":"transparent","cursor":"pointer","margin":"0","padding":"0","backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","width":"40px","height":"40px","borderRadius":"40px","pointerEvents":"auto","transform":"none"}}>
                      <img decoding="async" width="40" height="40" src="/_ext/framerusercontent.com/images/11KSGbIZoRSg4pjdnUoif6MKHI__1a440378.svg" alt="Next Arrow" />
                    </button>
                  </div>
                </fieldset>
              </section>
            </div>
          </div>
        </div>
        <div className="ssr-variant">
          <div className="framer-1n7ms7i-container">
            <div className="framer-ighnd framer-PrkU3 framer-1xpq4og framer-v-1xpq4og" data-framer-name="Variant 1" style={{"display":"flex","position":"absolute","mask":"linear-gradient(90deg, rgba(0,0,0,0) 0%, rgb(0, 0, 0) 4%, rgb(0, 0, 0) 96%, rgba(0, 0, 0, 0) 100%) add","WebkitMask":"linear-gradient(90deg, rgba(0,0,0,0) 0%, rgb(0, 0, 0) 4%, rgb(0, 0, 0) 96%, rgba(0, 0, 0, 0) 100%) add","width":"100%","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
              <ul style={{"display":"flex","position":"relative","listStyleType":"none","padding":"0","margin":"0","justifyContent":"flex-start","flexDirection":"row","gap":"100px","opacity":"1","alignItems":"center","width":"100%","height":"100%","maxHeight":"100%","maxWidth":"100%","transform":"translateX(-100px)"}}>
                <li className="ticker-item" aria-hidden="false" aria-posinset="1" aria-setsize="2" style={{"flexGrow":"0","flexShrink":"0","position":"relative","height":"fit-content","width":"fit-content","transform":"none"}}>
                  <div className="framer-155fqoj">
                    <div className="framer-121pp28" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    <div className="framer-1eb6sba" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                      <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                        {"//NOTIA"}
                      </p>
                    </div>
                  </div>
                </li>
                <li className="ticker-item" aria-hidden="false" aria-posinset="2" aria-setsize="2" style={{"flexGrow":"0","flexShrink":"0","position":"relative","height":"fit-content","width":"fit-content","transform":"none"}}>
                  <div className="framer-105r2es" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                    <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                      {c.news}
                    </p>
                  </div>
                </li>
              </ul>
            </div>
            {" "}
          </div>
        </div>
      </div>
      <div className="framer-uric3t" />
    </section>
  );
}
