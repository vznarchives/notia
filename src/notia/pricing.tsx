/* eslint-disable */
// @ts-nocheck -- derived from the verbatim template port (src/template/pricing.tsx); only content is swapped. Regenerate with scripts/template/notia-content.mjs.
"use client";
import Link from "next/link";
import { useState } from "react";
import type { PricingContent } from "./types";

export function NotiaPricing({ c }: { c: PricingContent }) {
  const [archived, setArchived] = useState(false);
  const tiers = archived ? c.archived : c.active;
  return (
    <section className="framer-xvtoea" id="pricing">
      <div className="framer-9w3ow7">
        <div className="framer-fbqnj5">
          <div className="framer-1kcu8ck" style={{"display":"flex","position":"relative"}}>
            <ul style={{"display":"flex","position":"relative","listStyleType":"none","padding":"0","margin":"0","justifyContent":"flex-start","flexDirection":"row","gap":"60px","opacity":"1","alignItems":"center","width":"100%","height":"100%","maxHeight":"100%","maxWidth":"100%","transform":"translateX(-60px)"}}>
              <li className="ticker-item" aria-hidden="false" aria-posinset="1" aria-setsize="2" style={{"flexGrow":"0","flexShrink":"0","position":"relative","height":"fit-content","width":"fit-content","transform":"none"}}>
                <div className="framer-fnd05a" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                  <h2 className="framer-text framer-styles-preset-1e3vt5c" data-styles-preset="makBFYxe8" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                    {c.heading}
                  </h2>
                </div>
              </li>
              <li className="ticker-item" aria-hidden="false" aria-posinset="2" aria-setsize="2" style={{"flexGrow":"0","flexShrink":"0","position":"relative","height":"fit-content","width":"fit-content","transform":"none"}}>
                <div className="framer-1arqki7" style={{"opacity":"1","transform":"none"}}>
                  <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-svo312" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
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
          <div className="framer-gn3suh">
            <div className="framer-j2egrq hidden-aak1h0 hidden-1gwjcs2" />
            <div className="framer-1ujp9d1">
              <div className="framer-h8pd82" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                  {c.intro}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="framer-1kni9ya">
        <div className="ssr-variant hidden-1gwjcs2 hidden-aak1h0">
          <div className="framer-a4jh71-container">
            <div className="framer-MchBi framer-ewCAb framer-4sYUk framer-qb53zx framer-v-qb53zx" data-framer-name="Desktop" style={{"filter":"grayscale(1)","WebkitFilter":"grayscale(1)","width":"100%"}}>
              <div className="framer-xyqm1j" style={{"backgroundColor":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(31, 31, 31, 0.1))","borderBottomLeftRadius":"21px","borderBottomRightRadius":"21px","borderTopLeftRadius":"21px","borderTopRightRadius":"21px"}}>
                {tiers[0] && (
<div className="framer-edyuzh-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"0px","borderTopLeftRadius":"20px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[0]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[0]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[0]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[0]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[0]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[0]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[1] && (
<div className="framer-1p4r474-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"0px","borderTopLeftRadius":"0px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[1]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[1]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[1]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[1]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[1]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[1]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[2] && (
<div className="framer-fgmqry-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-s10zlz" data-framer-name="Dark" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"0px","borderTopLeftRadius":"0px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                          {tiers[2]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","--extracted-1of0zx5":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto" style={{"--framer-text-color":"var(--extracted-1of0zx5, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                              {tiers[2]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                              {tiers[2]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                          {tiers[2]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-1owf9ff framer-1ygsj5w" data-framer-name="Primary small" data-border="true" href={tiers[2]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(26, 26, 26, 0.1))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31)))"}}>
                                {tiers[2]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d6ac6310-44f8-463f-a50e-6b3aae01ac2d, rgb(36, 36, 36))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"invert(1)","mask":"none","WebkitFilter":"invert(1)","WebkitMask":"none","opacity":"1"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[3] && (
<div className="framer-15dji3e-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"20px","borderTopLeftRadius":"0px","borderTopRightRadius":"20px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[3]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[3]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[3]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[3]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[3]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[3]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                <div className="framer-1vhbjqe">
                  <div className="framer-e2mg6z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                    <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                      {"Active"}
                    </p>
                  </div>
                  <div className="framer-1sxmmr7" data-border="true" data-highlight="true" tabIndex={0} role="switch" aria-checked={archived} aria-label="Show archived courses" onClick={() => setArchived((v) => !v)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setArchived((v) => !v); } }} style={{"--border-bottom-width":"1px","--border-color":"var(--token-9087304d-dc78-44e9-8bf8-71fff2eb7ef1, rgba(31, 31, 31, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                    <div className="framer-jg6i2l" style={{ ...(archived ? {} : { left: 0, right: "unset" }), transition: "left 200ms ease, right 200ms ease", "backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                      <div className="framer-7wkctt-container">
                        <div style={{"display":"contents"}}>
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                            <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                              <path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z" />
                            </g>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="framer-13i7pcy">
                    <div className="framer-2729bq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                      <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                        {"Archived"}
                      </p>
                    </div>
                    <div className="framer-f6gcmp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                      <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                        {`(${c.archived.length})`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="ssr-variant hidden-aak1h0 hidden-72rtr7">
          <div className="framer-a4jh71-container">
            <div className="framer-MchBi framer-ewCAb framer-4sYUk framer-qb53zx framer-v-ftg7we" data-framer-name="Phone" style={{"filter":"grayscale(1)","WebkitFilter":"grayscale(1)","width":"100%"}}>
              <div className="framer-xyqm1j" style={{"backgroundColor":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(31, 31, 31, 0.1))","borderBottomLeftRadius":"21px","borderBottomRightRadius":"21px","borderTopLeftRadius":"21px","borderTopRightRadius":"21px"}}>
                {tiers[0] && (
<div className="framer-edyuzh-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"0px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[0]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[0]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[0]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[0]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[0]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[0]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[1] && (
<div className="framer-1p4r474-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"0px","borderTopLeftRadius":"0px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[1]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[1]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[1]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[1]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[1]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[1]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[2] && (
<div className="framer-fgmqry-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-s10zlz" data-framer-name="Dark" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"0px","borderTopLeftRadius":"0px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                          {tiers[2]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","--extracted-1of0zx5":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto" style={{"--framer-text-color":"var(--extracted-1of0zx5, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                              {tiers[2]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                              {tiers[2]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                          {tiers[2]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-1owf9ff framer-1ygsj5w" data-framer-name="Primary small" data-border="true" href={tiers[2]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(26, 26, 26, 0.1))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31)))"}}>
                                {tiers[2]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d6ac6310-44f8-463f-a50e-6b3aae01ac2d, rgb(36, 36, 36))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"invert(1)","mask":"none","WebkitFilter":"invert(1)","WebkitMask":"none","opacity":"1"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[3] && (
<div className="framer-15dji3e-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"0px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[3]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[3]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[3]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[3]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[3]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[3]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                <div className="framer-1vhbjqe">
                  <div className="framer-e2mg6z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                    <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                      {"Active"}
                    </p>
                  </div>
                  <div className="framer-1sxmmr7" data-border="true" data-highlight="true" tabIndex={0} role="switch" aria-checked={archived} aria-label="Show archived courses" onClick={() => setArchived((v) => !v)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setArchived((v) => !v); } }} style={{"--border-bottom-width":"1px","--border-color":"var(--token-9087304d-dc78-44e9-8bf8-71fff2eb7ef1, rgba(31, 31, 31, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                    <div className="framer-jg6i2l" style={{ ...(archived ? {} : { left: 0, right: "unset" }), transition: "left 200ms ease, right 200ms ease", "backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                      <div className="framer-7wkctt-container">
                        <div style={{"display":"contents"}}>
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                            <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                              <path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z" />
                            </g>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="framer-13i7pcy">
                    <div className="framer-2729bq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                      <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                        {"Archived"}
                      </p>
                    </div>
                    <div className="framer-f6gcmp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                      <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                        {`(${c.archived.length})`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="ssr-variant hidden-1gwjcs2 hidden-72rtr7">
          <div className="framer-a4jh71-container">
            <div className="framer-MchBi framer-ewCAb framer-4sYUk framer-qb53zx framer-v-1kxd0jx" data-framer-name="Tablet" style={{"filter":"grayscale(1)","WebkitFilter":"grayscale(1)","width":"100%"}}>
              <div className="framer-xyqm1j" style={{"backgroundColor":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(31, 31, 31, 0.1))","borderBottomLeftRadius":"21px","borderBottomRightRadius":"21px","borderTopLeftRadius":"21px","borderTopRightRadius":"21px"}}>
                {tiers[0] && (
<div className="framer-edyuzh-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"0px","borderTopLeftRadius":"20px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[0]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[0]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[0]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[0]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[0]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[0]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[0]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[1] && (
<div className="framer-1p4r474-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"0px","borderTopLeftRadius":"0px","borderTopRightRadius":"20px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[1]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[1]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[1]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[1]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[1]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[1]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[1]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[2] && (
<div className="framer-fgmqry-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-s10zlz" data-framer-name="Dark" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"0px","borderTopLeftRadius":"0px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                          {tiers[2]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","--extracted-1of0zx5":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto" style={{"--framer-text-color":"var(--extracted-1of0zx5, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                              {tiers[2]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                              {tiers[2]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                          {tiers[2]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-1owf9ff framer-1ygsj5w" data-framer-name="Primary small" data-border="true" href={tiers[2]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(26, 26, 26, 0.1))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31)))"}}>
                                {tiers[2]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d6ac6310-44f8-463f-a50e-6b3aae01ac2d, rgb(36, 36, 36))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {tiers[2]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"invert(1)","mask":"none","WebkitFilter":"invert(1)","WebkitMask":"none","opacity":"1"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                {tiers[3] && (
<div className="framer-15dji3e-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-1VgET framer-0Uf5w framer-pdXnN framer-ewCAb framer-Za4l6 framer-1feqs0 framer-v-1feqs0" data-framer-name="Light" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","width":"100%","borderBottomLeftRadius":"0px","borderBottomRightRadius":"20px","borderTopLeftRadius":"0px","borderTopRightRadius":"0px"}}>
                    <div className="framer-bh18vv">
                      <div className="framer-fqd9k5" data-framer-component-type="RichTextContainer" style={{"--extracted-1w1cjl5":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <h6 className="framer-text framer-styles-preset-1mb15p2" data-styles-preset="S6XuLoTHF" dir="auto" style={{"--framer-text-color":"var(--extracted-1w1cjl5, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[3]?.name}
                        </h6>
                      </div>
                      <div className="framer-6e5wpj">
                        <div className="framer-hva5h4">
                          <div className="framer-a9bwm" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h2 className="framer-text framer-styles-preset-1lbmvdw" data-styles-preset="EVDzsZpox" dir="auto">
                              {tiers[3]?.figure}
                            </h2>
                          </div>
                          <div className="framer-1ps26jq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"translateY(-50%)"}}>
                            <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                              {tiers[3]?.unit}
                            </p>
                          </div>
                        </div>
                        <div className="framer-13qu1zz" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1hwgjnj">
                      <div className="framer-qpt0dm" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                        <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                          {tiers[3]?.summary}
                        </p>
                      </div>
                      <div className="framer-aoofp6-container">
                        <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-85k2wm framer-1ygsj5w" data-framer-name="Secondary small" data-border="true" href={tiers[3]?.href ?? "/courses"} style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"12px","borderBottomRightRadius":"12px","borderTopLeftRadius":"12px","borderTopRightRadius":"12px"}}>
                          <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}}>
                            <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
                              <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true" style={{"height":"100%","width":"100%"}}>
                                <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-10351p9" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                                  <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                                    <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                                      <use href="#svg751288301_9575" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="framer-yk1t5j" style={{"borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                            <div className="framer-1xuhufw" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {tiers[3]?.cta}
                              </p>
                            </div>
                          </div>
                        </a>
                      </div>
                      <div className="framer-1o4q1py" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-bde2e395-c009-40f0-b913-fdb5327aebb7, rgba(26, 26, 26, 0.06))","--border-left-width":"1px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-1273543a-0813-435f-bd61-d8398d80d684, rgb(240, 240, 240))"}} />
                    </div>
                    <div className="framer-17cm4vx">
                      <div className="framer-1gf2585">
                        <div className="framer-682gbg" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[0]}
                          </p>
                        </div>
                        <div className="framer-fvbdd1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[1]}
                          </p>
                        </div>
                        <div className="framer-19dao2t" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[2]}
                          </p>
                        </div>
                        <div className="framer-batn91" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {tiers[3]?.points[3]}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-os750n" style={{"filter":"none","mask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","WebkitFilter":"none","WebkitMask":"linear-gradient(148deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 39.95988175675676%) add","opacity":"0.29"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <img decoding="async" loading="lazy" width="4447" height="6670" sizes="(min-width: 1200px) max((max(100vw - 80px, 1px) - 5px) / 4, 1px), (max-width: 809.98px) calc(max(100vw - 40px, 1px) - 2px), (min-width: 810px) and (max-width: 1199.98px) max((max(100vw - 80px, 1px) - 3px) / 2, 50px)" srcSet="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__af47de54.jpg 682w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__5447f69b.jpg 1365w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dcc37ff8.jpg 2730w,/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg 4447w" src="/_ext/framerusercontent.com/images/lu9xdgbj7zB5GkewV6UCW9Y68__dc74c65b.jpg" alt="a close up of a white wall with wavy lines" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                      </div>
                    </div>
                  </div>
                </div>
)}
                <div className="framer-1vhbjqe">
                  <div className="framer-e2mg6z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                    <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                      {"Active"}
                    </p>
                  </div>
                  <div className="framer-1sxmmr7" data-border="true" data-highlight="true" tabIndex={0} role="switch" aria-checked={archived} aria-label="Show archived courses" onClick={() => setArchived((v) => !v)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setArchived((v) => !v); } }} style={{"--border-bottom-width":"1px","--border-color":"var(--token-9087304d-dc78-44e9-8bf8-71fff2eb7ef1, rgba(31, 31, 31, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                    <div className="framer-jg6i2l" style={{ ...(archived ? {} : { left: 0, right: "unset" }), transition: "left 200ms ease, right 200ms ease", "backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                      <div className="framer-7wkctt-container">
                        <div style={{"display":"contents"}}>
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                            <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                              <path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z" />
                            </g>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="framer-13i7pcy">
                    <div className="framer-2729bq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                      <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                        {"Archived"}
                      </p>
                    </div>
                    <div className="framer-f6gcmp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                      <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-8bd3e8bd-c381-4ace-be55-ac65455a2545, rgba(26, 26, 26, 0.6)))"}}>
                        {`(${c.archived.length})`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="ssr-variant">
          <div className="framer-16pwjpe-container">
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
    </section>
  );
}
