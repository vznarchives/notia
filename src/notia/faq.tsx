/* eslint-disable */
// @ts-nocheck -- derived from the verbatim template port (src/template/faq.tsx); only content is swapped. Regenerate with scripts/template/notia-content.mjs.
"use client";
import Link from "next/link";
import { useState } from "react";
import type { FaqContent } from "./types";

export function NotiaFaq({ c }: { c: FaqContent }) {
  const [open, setOpen] = useState(0);
  const toggle = (k: number) => setOpen((o) => (o === k ? -1 : k));
  const keys = (k: number) => (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(k); } };
  return (
    <section className="framer-1lgli9y">
      <div className="framer-1awoy5q">
        <div className="framer-1lo70xe">
          <div className="framer-dhgyfx">
            <div className="framer-mwtr59">
              <div className="framer-10xjlaa">
                <div className="framer-cq5xb8" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-18a5q2a" data-border="true" />
                  <div className="framer-9szvzp" />
                  <div className="framer-191vpqu" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                    <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                      {c.eyebrow}
                    </p>
                  </div>
                </div>
                <div className="framer-mkk00w" data-framer-component-type="RichTextContainer" style={{"opacity":"1","transform":"none"}}>
                  <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                    {c.intro}
                  </p>
                </div>
              </div>
              <div className="framer-1iw3dnh">
                <div className="framer-1h875kl" data-framer-component-type="RichTextContainer" style={{"opacity":"1","transform":"none"}}>
                  <h2 className="framer-text framer-styles-preset-6s66nj" data-styles-preset="JJutLEKrf" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                    {c.title}
                  </h2>
                </div>
                <div className="ssr-variant">
                  <div className="framer-yrkiv0-container" style={{"opacity":"1","transform":"none"}}>
                    <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-1wpq3gf framer-1ygsj5w" data-framer-name="Primary" href={c.cta.href} style={{"--border-bottom-width":"0px","--border-color":"rgba(0, 0, 0, 0)","--border-left-width":"0px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"0px","backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","width":"100%","borderBottomLeftRadius":"16px","borderBottomRightRadius":"16px","borderTopLeftRadius":"16px","borderTopRightRadius":"16px"}}>
                      <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                        <div className="framer-x5l8-container" style={{"filter":"none","WebkitFilter":"none"}}>
                          <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true">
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
                          <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.cta.label}
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <div className="framer-hrjoao">
              <div className="ssr-variant">
                <div className="framer-g4pdb9-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-4z0cW framer-sdin9b framer-v-sdin9b" data-framer-name="Question 1" style={{"width":"100%"}}>
                    <div className="framer-hqme98-container">
                      {((k) => (open === k ? (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-p76wqw" data-framer-name="Open" data-highlight="true" tabIndex={0} role="button" aria-expanded={true} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"none"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="framer-gvm7ja">
                            <div className="framer-17q3i51" data-framer-name={"By encoding \"Project Physics\"—the relationship between time, cost, and physical reality. We see the ripples in a schedule that lead to a cost explosion six months down the line."} data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-paragraph-spacing":"0px","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                                {c.faq[k]?.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
) : (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-1ixyqmp" data-framer-name="Close" data-highlight="true" tabIndex={0} role="button" aria-expanded={false} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"rotate(45deg)"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
)))(0)}
                    </div>
                    <div className="framer-6gbuax-container">
                      {((k) => (open === k ? (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-p76wqw" data-framer-name="Open" data-highlight="true" tabIndex={0} role="button" aria-expanded={true} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"none"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="framer-gvm7ja">
                            <div className="framer-17q3i51" data-framer-name={"By encoding \"Project Physics\"—the relationship between time, cost, and physical reality. We see the ripples in a schedule that lead to a cost explosion six months down the line."} data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-paragraph-spacing":"0px","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                                {c.faq[k]?.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
) : (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-1ixyqmp" data-framer-name="Close" data-highlight="true" tabIndex={0} role="button" aria-expanded={false} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"rotate(45deg)"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
)))(1)}
                    </div>
                    <div className="framer-hgpmcr-container">
                      {((k) => (open === k ? (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-p76wqw" data-framer-name="Open" data-highlight="true" tabIndex={0} role="button" aria-expanded={true} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"none"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="framer-gvm7ja">
                            <div className="framer-17q3i51" data-framer-name={"By encoding \"Project Physics\"—the relationship between time, cost, and physical reality. We see the ripples in a schedule that lead to a cost explosion six months down the line."} data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-paragraph-spacing":"0px","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                                {c.faq[k]?.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
) : (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-1ixyqmp" data-framer-name="Close" data-highlight="true" tabIndex={0} role="button" aria-expanded={false} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"rotate(45deg)"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
)))(2)}
                    </div>
                    <div className="framer-119rsvg-container">
                      {((k) => (open === k ? (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-p76wqw" data-framer-name="Open" data-highlight="true" tabIndex={0} role="button" aria-expanded={true} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"none"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="framer-gvm7ja">
                            <div className="framer-17q3i51" data-framer-name={"By encoding \"Project Physics\"—the relationship between time, cost, and physical reality. We see the ripples in a schedule that lead to a cost explosion six months down the line."} data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-paragraph-spacing":"0px","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                                {c.faq[k]?.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
) : (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-1ixyqmp" data-framer-name="Close" data-highlight="true" tabIndex={0} role="button" aria-expanded={false} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"rotate(45deg)"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
)))(3)}
                    </div>
                    <div className="framer-ulg0tb-container">
                      {((k) => (open === k ? (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-p76wqw" data-framer-name="Open" data-highlight="true" tabIndex={0} role="button" aria-expanded={true} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"none"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="framer-gvm7ja">
                            <div className="framer-17q3i51" data-framer-name={"By encoding \"Project Physics\"—the relationship between time, cost, and physical reality. We see the ripples in a schedule that lead to a cost explosion six months down the line."} data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-paragraph-spacing":"0px","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                                {c.faq[k]?.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
) : (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-1ixyqmp" data-framer-name="Close" data-highlight="true" tabIndex={0} role="button" aria-expanded={false} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"rotate(45deg)"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
)))(4)}
                    </div>
                    <div className="framer-b7f2cn-container">
                      {((k) => (open === k ? (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-p76wqw" data-framer-name="Open" data-highlight="true" tabIndex={0} role="button" aria-expanded={true} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"none"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="framer-gvm7ja">
                            <div className="framer-17q3i51" data-framer-name={"By encoding \"Project Physics\"—the relationship between time, cost, and physical reality. We see the ripples in a schedule that lead to a cost explosion six months down the line."} data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-paragraph-spacing":"0px","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                                {c.faq[k]?.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
) : (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-1ixyqmp" data-framer-name="Close" data-highlight="true" tabIndex={0} role="button" aria-expanded={false} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"rotate(45deg)"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
)))(5)}
                    </div>
                    <div className="framer-3dksz-container">
                      {((k) => (open === k ? (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-p76wqw" data-framer-name="Open" data-highlight="true" tabIndex={0} role="button" aria-expanded={true} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"none"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="framer-gvm7ja">
                            <div className="framer-17q3i51" data-framer-name={"By encoding \"Project Physics\"—the relationship between time, cost, and physical reality. We see the ripples in a schedule that lead to a cost explosion six months down the line."} data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8))","--framer-paragraph-spacing":"0px","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-70621049-13a0-49bc-81dd-0fd3bbfd7856, rgba(255, 255, 255, 0.8)))"}}>
                                {c.faq[k]?.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
) : (
<div className="framer-hYikM framer-Cp3im framer-jAxV0 framer-1ixyqmp framer-v-1ixyqmp" data-framer-name="Close" data-highlight="true" tabIndex={0} role="button" aria-expanded={false} onClick={() => toggle(k)} onKeyDown={keys(k)} style={{"width":"100%"}}>
                        <div className="framer-1z04rk" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px","boxShadow":"0px 8px 13px 3px rgba(0, 0, 0, 0)","transform":"none"}}>
                          <div className="framer-176g870">
                            <div className="framer-1x2yv4" data-framer-name="How does it predict disasters?" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"0.9","transform":"none"}}>
                              <h4 className="framer-text framer-styles-preset-1lvxtxq" data-styles-preset="xg988aztz" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.faq[k]?.q}
                              </h4>
                            </div>
                            <div className="framer-1fx0bz9-container" style={{"transform":"rotate(45deg)"}}>
                              <div style={{"display":"contents"}}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                  <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="bold">
                                    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
)))(6)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="framer-7g7zfn">
          <div className="framer-vk47v8">
            <div className="framer-1h1hczv" style={{"display":"flex","position":"relative"}}>
              <ul style={{"display":"flex","position":"relative","listStyleType":"none","padding":"0","margin":"0","justifyContent":"flex-start","flexDirection":"row","gap":"60px","opacity":"1","alignItems":"center","width":"100%","height":"100%","maxHeight":"100%","maxWidth":"100%","transform":"translateX(-60px)"}}>
                <li className="ticker-item" aria-hidden="false" aria-posinset="1" aria-setsize="2" style={{"flexGrow":"0","flexShrink":"0","position":"relative","height":"fit-content","width":"fit-content","transform":"none"}}>
                  <div className="framer-15dsys9" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                    <h2 className="framer-text framer-styles-preset-1e3vt5c" data-styles-preset="makBFYxe8" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                      {c.more.heading}
                    </h2>
                  </div>
                </li>
                <li className="ticker-item" aria-hidden="false" aria-posinset="2" aria-setsize="2" style={{"flexGrow":"0","flexShrink":"0","position":"relative","height":"fit-content","width":"fit-content","transform":"none"}}>
                  <div className="framer-1fdx726" style={{"opacity":"1","transform":"none"}}>
                    <div data-framer-component-type="SVG" parentsize="0" _constraints="[object Object]" rotation="0" shadows="" className="framer-1njcxv8" aria-hidden="true" style={{"imageRendering":"pixelated","flexShrink":"0"}}>
                      <div className="svgContainer" style={{"width":"100%","height":"100%","aspectRatio":"inherit"}}>
                        <svg style={{"width":"100%","height":"100%","overflow":"visible"}}>
                          <use href="#svg1041559296_1307" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
            {" "}
            <div className="framer-fyjvje">
              <div className="framer-1xp9iiv hidden-aak1h0 hidden-1gwjcs2" />
              <div className="framer-ch4so2">
                <div className="framer-cf5tb6" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                  <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))"}}>
                    {c.more.intro}
                  </p>
                </div>
                <div className="ssr-variant">
                  <div className="framer-dqb4l3-container">
                    <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-1wpq3gf framer-1ygsj5w" data-framer-name="Primary" href={c.more.cta.href} style={{"--border-bottom-width":"0px","--border-color":"rgba(0, 0, 0, 0)","--border-left-width":"0px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"0px","backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","width":"100%","borderBottomLeftRadius":"16px","borderBottomRightRadius":"16px","borderTopLeftRadius":"16px","borderTopRightRadius":"16px"}}>
                      <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                        <div className="framer-x5l8-container" style={{"filter":"none","WebkitFilter":"none"}}>
                          <div className="framer-B37bi framer-935gnt framer-v-935gnt" data-framer-name="Animation 1" data-highlight="true">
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
                          <p className="framer-text framer-styles-preset-vad88t" data-styles-preset="ZpxdeRFVn" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.more.cta.label}
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="framer-3xy3nb" data-framer-name="Blog Content">
            <div className="framer-xjpx3h" data-border="true" style={{"opacity":"1","transform":"none"}}>
              <div className="ssr-variant hidden-1gwjcs2 hidden-aak1h0">
                <div className="framer-uqp45e-container">
                  <a className="framer-mMd2B framer-NLzyp framer-IWlkI framer-ewCAb framer-PrkU3 framer-4sYUk framer-lllamz framer-v-lllamz framer-13anv95" data-framer-name="Desktop 1" href={c.more.items[0].href} style={{"width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                    <div className="framer-1uxaamp" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-14ma7w0">
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="3840" height="2160" sizes="(min-width: 1200px) max((100vw - 144px) / 3, 1px), (max-width: 809.98px) calc(100vw - 64px), (min-width: 810px) and (max-width: 1199.98px) max(max((100vw - 124px) / 2, 50px), 1px)" srcSet="/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__8009f6ff.jpeg 512w,/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__c55feb6e.jpeg 1024w,/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__6d2f0331.jpeg 2048w,/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__acb2ecf1.jpeg 3840w" src="/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__acb2ecf1.jpeg" alt="boy in front of computer monitor" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                    <div className="framer-1gawgd0" style={{"backgroundColor":"var(--token-cb03b36a-fc35-49b5-9cdf-dbfb396d4164, rgb(214, 214, 214))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-16phb6m">
                        <div className="framer-vsn344">
                          <div className="framer-5v69mp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[0].tag}
                            </p>
                          </div>
                          <div className="framer-1ch817y" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h4 className="framer-text framer-styles-preset-3kxvma" data-styles-preset="ZAzOZJut9" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[0].title}
                            </h4>
                          </div>
                        </div>
                        <div className="framer-11w28ai" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {c.more.items[0].text}
                          </p>
                        </div>
                      </div>
                      <div className="framer-1iov2wt">
                        <div className="framer-1iqryof">
                          <div className="framer-drcrri" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {"Find it in"}
                            </p>
                          </div>
                          <div className="framer-14d9e4z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[0].where}
                            </p>
                          </div>
                        </div>
                        <div className="framer-s9ieqn" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                          <div className="framer-6puvem-container" style={{"transform":"rotate(-45deg)"}}>
                            <div style={{"display":"contents"}}>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                                  <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
                                </g>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
              <div className="ssr-variant hidden-72rtr7">
                <div className="framer-uqp45e-container">
                  <a className="framer-mMd2B framer-NLzyp framer-IWlkI framer-ewCAb framer-PrkU3 framer-4sYUk framer-lllamz framer-v-3wn59c framer-13anv95" data-framer-name="Mobile 1" href={c.more.items[0].href} style={{"width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                    <div className="framer-1uxaamp" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-14ma7w0">
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="3840" height="2160" sizes="(min-width: 1200px) max((100vw - 144px) / 3, 1px), (max-width: 809.98px) calc(100vw - 64px), (min-width: 810px) and (max-width: 1199.98px) max(max((100vw - 124px) / 2, 50px), 1px)" srcSet="/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__8009f6ff.jpeg 512w,/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__c55feb6e.jpeg 1024w,/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__6d2f0331.jpeg 2048w,/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__acb2ecf1.jpeg 3840w" src="/_ext/framerusercontent.com/images/862JbA3xEJjbdSDVyKEwOZ0f2g__acb2ecf1.jpeg" alt="boy in front of computer monitor" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                    <div className="framer-1gawgd0" style={{"backgroundColor":"var(--token-cb03b36a-fc35-49b5-9cdf-dbfb396d4164, rgb(214, 214, 214))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-16phb6m">
                        <div className="framer-vsn344">
                          <div className="framer-5v69mp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[0].tag}
                            </p>
                          </div>
                          <div className="framer-1ch817y" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h4 className="framer-text framer-styles-preset-3kxvma" data-styles-preset="ZAzOZJut9" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[0].title}
                            </h4>
                          </div>
                        </div>
                        <div className="framer-11w28ai" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {c.more.items[0].text}
                          </p>
                        </div>
                      </div>
                      <div className="framer-1iov2wt">
                        <div className="framer-1iqryof">
                          <div className="framer-drcrri" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {"Find it in"}
                            </p>
                          </div>
                          <div className="framer-14d9e4z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[0].where}
                            </p>
                          </div>
                        </div>
                        <div className="framer-s9ieqn" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                          <div className="framer-6puvem-container" style={{"transform":"rotate(-45deg)"}}>
                            <div style={{"display":"contents"}}>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                                  <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
                                </g>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>
            <div className="framer-wuel3w" data-border="true" style={{"opacity":"1","transform":"none"}}>
              <div className="ssr-variant hidden-1gwjcs2 hidden-aak1h0">
                <div className="framer-gsgirj-container">
                  <a className="framer-mMd2B framer-NLzyp framer-IWlkI framer-ewCAb framer-PrkU3 framer-4sYUk framer-lllamz framer-v-wmmrbx framer-13anv95" data-framer-name="Desktop 2" href={c.more.items[1].href} style={{"width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                    <div className="framer-1uxaamp" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-14ma7w0">
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="3840" height="2160" sizes="(min-width: 1200px) max((100vw - 144px) / 3, 1px), (max-width: 809.98px) calc(100vw - 64px), (min-width: 810px) and (max-width: 1199.98px) max(max((100vw - 124px) / 2, 50px), 1px)" srcSet="/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__8009f6ff.jpeg 512w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__c55feb6e.jpeg 1024w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__6d2f0331.jpeg 2048w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__acb2ecf1.jpeg 3840w" src="/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__acb2ecf1.jpeg" alt="people doing office works" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                    <div className="framer-1gawgd0" style={{"backgroundColor":"var(--token-cb03b36a-fc35-49b5-9cdf-dbfb396d4164, rgb(214, 214, 214))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-16phb6m">
                        <div className="framer-vsn344">
                          <div className="framer-5v69mp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].tag}
                            </p>
                          </div>
                          <div className="framer-1ch817y" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h4 className="framer-text framer-styles-preset-3kxvma" data-styles-preset="ZAzOZJut9" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].title}
                            </h4>
                          </div>
                        </div>
                        <div className="framer-11w28ai" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {c.more.items[1].text}
                          </p>
                        </div>
                      </div>
                      <div className="framer-1iov2wt">
                        <div className="framer-1iqryof">
                          <div className="framer-drcrri" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {"Find it in"}
                            </p>
                          </div>
                          <div className="framer-14d9e4z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].where}
                            </p>
                          </div>
                        </div>
                        <div className="framer-s9ieqn" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                          <div className="framer-6puvem-container" style={{"transform":"rotate(-45deg)"}}>
                            <div style={{"display":"contents"}}>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                                  <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
                                </g>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
              <div className="ssr-variant hidden-aak1h0 hidden-72rtr7">
                <div className="framer-gsgirj-container">
                  <a className="framer-mMd2B framer-NLzyp framer-IWlkI framer-ewCAb framer-PrkU3 framer-4sYUk framer-lllamz framer-v-3wn59c framer-13anv95" data-framer-name="Mobile 1" href={c.more.items[1].href} style={{"width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                    <div className="framer-1uxaamp" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-14ma7w0">
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="3840" height="2160" sizes="(min-width: 1200px) max((100vw - 144px) / 3, 1px), (max-width: 809.98px) calc(100vw - 64px), (min-width: 810px) and (max-width: 1199.98px) max(max((100vw - 124px) / 2, 50px), 1px)" srcSet="/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__8009f6ff.jpeg 512w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__c55feb6e.jpeg 1024w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__6d2f0331.jpeg 2048w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__acb2ecf1.jpeg 3840w" src="/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__acb2ecf1.jpeg" alt="people doing office works" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                    <div className="framer-1gawgd0" style={{"backgroundColor":"var(--token-cb03b36a-fc35-49b5-9cdf-dbfb396d4164, rgb(214, 214, 214))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-16phb6m">
                        <div className="framer-vsn344">
                          <div className="framer-5v69mp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].tag}
                            </p>
                          </div>
                          <div className="framer-1ch817y" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h4 className="framer-text framer-styles-preset-3kxvma" data-styles-preset="ZAzOZJut9" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].title}
                            </h4>
                          </div>
                        </div>
                        <div className="framer-11w28ai" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {c.more.items[1].text}
                          </p>
                        </div>
                      </div>
                      <div className="framer-1iov2wt">
                        <div className="framer-1iqryof">
                          <div className="framer-drcrri" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {"Find it in"}
                            </p>
                          </div>
                          <div className="framer-14d9e4z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].where}
                            </p>
                          </div>
                        </div>
                        <div className="framer-s9ieqn" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                          <div className="framer-6puvem-container" style={{"transform":"rotate(-45deg)"}}>
                            <div style={{"display":"contents"}}>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                                  <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
                                </g>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
              <div className="ssr-variant hidden-1gwjcs2 hidden-72rtr7">
                <div className="framer-gsgirj-container">
                  <a className="framer-mMd2B framer-NLzyp framer-IWlkI framer-ewCAb framer-PrkU3 framer-4sYUk framer-lllamz framer-v-1utwcfm framer-13anv95" data-framer-name="Mobile 2" href={c.more.items[1].href} style={{"width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                    <div className="framer-1uxaamp" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-14ma7w0">
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="3840" height="2160" sizes="(min-width: 1200px) max((100vw - 144px) / 3, 1px), (max-width: 809.98px) calc(100vw - 64px), (min-width: 810px) and (max-width: 1199.98px) max(max((100vw - 124px) / 2, 50px), 1px)" srcSet="/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__8009f6ff.jpeg 512w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__c55feb6e.jpeg 1024w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__6d2f0331.jpeg 2048w,/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__acb2ecf1.jpeg 3840w" src="/_ext/framerusercontent.com/images/YKAEpvQFebP2OETEJDVNip8UTg__acb2ecf1.jpeg" alt="people doing office works" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                    <div className="framer-1gawgd0" style={{"backgroundColor":"var(--token-cb03b36a-fc35-49b5-9cdf-dbfb396d4164, rgb(214, 214, 214))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-16phb6m">
                        <div className="framer-vsn344">
                          <div className="framer-5v69mp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].tag}
                            </p>
                          </div>
                          <div className="framer-1ch817y" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h4 className="framer-text framer-styles-preset-3kxvma" data-styles-preset="ZAzOZJut9" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].title}
                            </h4>
                          </div>
                        </div>
                        <div className="framer-11w28ai" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {c.more.items[1].text}
                          </p>
                        </div>
                      </div>
                      <div className="framer-1iov2wt">
                        <div className="framer-1iqryof">
                          <div className="framer-drcrri" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {"Find it in"}
                            </p>
                          </div>
                          <div className="framer-14d9e4z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[1].where}
                            </p>
                          </div>
                        </div>
                        <div className="framer-s9ieqn" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                          <div className="framer-6puvem-container" style={{"transform":"rotate(-45deg)"}}>
                            <div style={{"display":"contents"}}>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                                  <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
                                </g>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>
            <div className="framer-wo3yud" data-border="true" style={{"opacity":"1","transform":"none"}}>
              <div className="ssr-variant hidden-1gwjcs2 hidden-aak1h0">
                <div className="framer-pwd4ti-container">
                  <a className="framer-mMd2B framer-NLzyp framer-IWlkI framer-ewCAb framer-PrkU3 framer-4sYUk framer-lllamz framer-v-lllamz framer-13anv95" data-framer-name="Desktop 1" href={c.more.items[2].href} style={{"width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                    <div className="framer-1uxaamp" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-14ma7w0">
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="5363" height="3575" sizes="(min-width: 1200px) max((100vw - 144px) / 3, 1px), (max-width: 809.98px) calc(100vw - 64px), (min-width: 810px) and (max-width: 1199.98px) max(max((100vw - 124px) / 2, 50px), 1px)" srcSet="/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__19411c58.jpeg 512w,/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__e853649d.jpeg 1024w,/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__306fc6d2.jpeg 2048w,/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__64ecc6b1.jpeg 4096w,/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__698e4192.jpeg 5363w" src="/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__698e4192.jpeg" alt="sittin people beside table inside room" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                    <div className="framer-1gawgd0" style={{"backgroundColor":"var(--token-cb03b36a-fc35-49b5-9cdf-dbfb396d4164, rgb(214, 214, 214))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-16phb6m">
                        <div className="framer-vsn344">
                          <div className="framer-5v69mp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[2].tag}
                            </p>
                          </div>
                          <div className="framer-1ch817y" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h4 className="framer-text framer-styles-preset-3kxvma" data-styles-preset="ZAzOZJut9" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[2].title}
                            </h4>
                          </div>
                        </div>
                        <div className="framer-11w28ai" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {c.more.items[2].text}
                          </p>
                        </div>
                      </div>
                      <div className="framer-1iov2wt">
                        <div className="framer-1iqryof">
                          <div className="framer-drcrri" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {"Find it in"}
                            </p>
                          </div>
                          <div className="framer-14d9e4z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[2].where}
                            </p>
                          </div>
                        </div>
                        <div className="framer-s9ieqn" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                          <div className="framer-6puvem-container" style={{"transform":"rotate(-45deg)"}}>
                            <div style={{"display":"contents"}}>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                                  <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
                                </g>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
              <div className="ssr-variant hidden-72rtr7">
                <div className="framer-pwd4ti-container">
                  <a className="framer-mMd2B framer-NLzyp framer-IWlkI framer-ewCAb framer-PrkU3 framer-4sYUk framer-lllamz framer-v-3wn59c framer-13anv95" data-framer-name="Mobile 1" href={c.more.items[2].href} style={{"width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                    <div className="framer-1uxaamp" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-14ma7w0">
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="5363" height="3575" sizes="(min-width: 1200px) max((100vw - 144px) / 3, 1px), (max-width: 809.98px) calc(100vw - 64px), (min-width: 810px) and (max-width: 1199.98px) max(max((100vw - 124px) / 2, 50px), 1px)" srcSet="/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__19411c58.jpeg 512w,/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__e853649d.jpeg 1024w,/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__306fc6d2.jpeg 2048w,/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__64ecc6b1.jpeg 4096w,/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__698e4192.jpeg 5363w" src="/_ext/framerusercontent.com/images/egDVD5dc2AvUIZKG0seuGXtH0__698e4192.jpeg" alt="sittin people beside table inside room" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                    <div className="framer-1gawgd0" style={{"backgroundColor":"var(--token-cb03b36a-fc35-49b5-9cdf-dbfb396d4164, rgb(214, 214, 214))","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-16phb6m">
                        <div className="framer-vsn344">
                          <div className="framer-5v69mp" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[2].tag}
                            </p>
                          </div>
                          <div className="framer-1ch817y" data-framer-component-type="RichTextContainer" style={{"--extracted-1eung3n":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <h4 className="framer-text framer-styles-preset-3kxvma" data-styles-preset="ZAzOZJut9" dir="auto" style={{"--framer-text-color":"var(--extracted-1eung3n, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[2].title}
                            </h4>
                          </div>
                        </div>
                        <div className="framer-11w28ai" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                            {c.more.items[2].text}
                          </p>
                        </div>
                      </div>
                      <div className="framer-1iov2wt">
                        <div className="framer-1iqryof">
                          <div className="framer-drcrri" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-g3iomj" data-styles-preset="rpFaT2gyu" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {"Find it in"}
                            </p>
                          </div>
                          <div className="framer-14d9e4z" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                            <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                              {c.more.items[2].where}
                            </p>
                          </div>
                        </div>
                        <div className="framer-s9ieqn" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                          <div className="framer-6puvem-container" style={{"transform":"rotate(-45deg)"}}>
                            <div style={{"display":"contents"}}>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","flexShrink":"0"}}>
                                <g color="var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))" weight="regular">
                                  <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
                                </g>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
