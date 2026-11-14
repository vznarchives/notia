/* eslint-disable */
// @ts-nocheck -- derived from the verbatim template port (src/template/process.tsx); only content is swapped. Regenerate with scripts/template/notia-content.mjs.
"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ProcessContent } from "./types";

export function NotiaProcess({ c }: { c: ProcessContent }) {
  const [active, setActive] = useState(0);
  const [pending, start] = useTransition();
  const router = useRouter();
  const pick = (k: number) => ({ role: "button", tabIndex: 0, "aria-expanded": active === k, onClick: () => setActive(k), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(k); } }, style: { cursor: "pointer" } });
  const build = (e: React.MouseEvent) => {
    if (!c.build.action) return; // plain link
    e.preventDefault();
    start(async () => {
      const r = await c.build.action!();
      if (r.ok) { toast.success("Roadmap updated"); router.refresh(); } else toast.error(r.error ?? "Couldn't build the roadmap");
    });
  };
  return (
    <section className="framer-1gchb34">
      <div className="framer-m84oqa">
        <div className="framer-1muttyf">
          <div className="framer-12ikk9e">
            <div className="framer-acrqpn" style={{"opacity":"1","transform":"none"}}>
              <div className="framer-1jeu1m7" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                <p className="framer-text framer-styles-preset-1kttsz8" data-styles-preset="H87wd16JZ" dir="auto" style={{"--framer-text-color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))"}}>
                  {c.eyebrow}
                </p>
              </div>
              <div className="framer-6des2w" />
              <div className="framer-j2nrvx" data-border="true" />
            </div>
            <div className="framer-u4hjim">
              <div className="framer-li51i0" data-framer-component-type="RichTextContainer" style={{"opacity":"1","transform":"none"}}>
                <h2 className="framer-text framer-styles-preset-6s66nj" data-styles-preset="JJutLEKrf" dir="auto" style={{"--framer-text-color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))"}}>
                  {c.title}
                </h2>
              </div>
            </div>
            <div className="framer-139tig8">
              <div className="framer-15kdlea" data-border="true" style={{"opacity":"1","transform":"none"}}>
                <div className="ssr-variant">
                  <div className="framer-1nphcmz" style={{"opacity":"1","transform":"none"}}>
                    <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                      <img decoding="async" loading="lazy" width="1886" height="1886" sizes="(min-width: 1200px) min(max(min(max((100vw - 90px) / 2, 1px), 400px) - 60px, 1px), 300px), (max-width: 809.98px) min(max(100vw - 100px, 1px), 300px), (min-width: 810px) and (max-width: 1199.98px) min(max(100vw - 140px, 1px), 300px)" srcSet="/_ext/framerusercontent.com/images/liXydHdt7Kdt6VKUzzjSZwFJ4FA__5bc5623f.png 512w,/_ext/framerusercontent.com/images/liXydHdt7Kdt6VKUzzjSZwFJ4FA__919516ba.png 1024w,/_ext/framerusercontent.com/images/liXydHdt7Kdt6VKUzzjSZwFJ4FA__d96d55ad.png 1886w" src="/_ext/framerusercontent.com/images/liXydHdt7Kdt6VKUzzjSZwFJ4FA__d96d55ad.png" alt="" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                    </div>
                  </div>
                </div>
                <div className="ssr-variant">
                  <div className="framer-3c1g8n">
                    <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                      <img decoding="async" loading="lazy" width="3246" height="2332" sizes="(min-width: 1200px) min(max((100vw - 90px) / 2, 1px), 400px), (max-width: 809.98px) calc(100vw - 40px), (min-width: 810px) and (max-width: 1199.98px) calc(100vw - 80px)" srcSet="/_ext/framerusercontent.com/images/QRyW2z7jtn8Iu8Ohz7dYmwxFJo__4063dc72.png 512w,/_ext/framerusercontent.com/images/QRyW2z7jtn8Iu8Ohz7dYmwxFJo__bcef26b3.png 1024w,/_ext/framerusercontent.com/images/QRyW2z7jtn8Iu8Ohz7dYmwxFJo__89221dec.png 2048w,/_ext/framerusercontent.com/images/QRyW2z7jtn8Iu8Ohz7dYmwxFJo__9f5c1cac.png 3246w" src="/_ext/framerusercontent.com/images/QRyW2z7jtn8Iu8Ohz7dYmwxFJo__9f5c1cac.png" alt="" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="ssr-variant hidden-1gwjcs2">
                <div className="framer-1qwibo7-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-M775h framer-1lff5ju framer-v-1lff5ju" data-framer-name="Desktop 1" style={{"width":"100%"}}>
                    <div className="framer-1u6f3fs">
                      {c.steps[0] && (<div className="framer-nh7bcb-container">
                        {((k) => (active === k ? (
<div className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-u7b82f" data-border="true" data-framer-name="Desktop 1" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-43e12fc0-2708-44e1-b97f-f643a4a4a7dc, rgba(255, 255, 255, 0.03))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-41350212-a7bf-4726-bdc8-a9ad66e2bba8, rgba(255, 255, 255, 0.04))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                              <div className="framer-1j28j21" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                                <div className="framer-sridzb" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                  <p className="framer-text framer-styles-preset-hsw7qb" data-styles-preset="Bo_GdGAZH" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                    {c.steps[k]?.tag}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="framer-l9t40" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1r86tz6" data-styles-preset="hq8a_T1lX" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.steps[k]?.text}
                              </p>
                            </div>
                          </div>
                        </div>
) : (
<div {...pick(k)} className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-17pzoqo" data-border="true" data-framer-name="Desktop 2" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"rgba(255, 255, 255, 0.1)","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"rgba(255, 255, 255, 0)","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
)))(0)}
                      </div>)}
                    </div>
                    <div className="framer-1gx6uqv">
                      {c.steps[1] && (<div className="framer-1qnjd63-container">
                        {((k) => (active === k ? (
<div className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-u7b82f" data-border="true" data-framer-name="Desktop 1" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-43e12fc0-2708-44e1-b97f-f643a4a4a7dc, rgba(255, 255, 255, 0.03))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-41350212-a7bf-4726-bdc8-a9ad66e2bba8, rgba(255, 255, 255, 0.04))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                              <div className="framer-1j28j21" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                                <div className="framer-sridzb" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                  <p className="framer-text framer-styles-preset-hsw7qb" data-styles-preset="Bo_GdGAZH" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                    {c.steps[k]?.tag}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="framer-l9t40" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1r86tz6" data-styles-preset="hq8a_T1lX" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.steps[k]?.text}
                              </p>
                            </div>
                          </div>
                        </div>
) : (
<div {...pick(k)} className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-17pzoqo" data-border="true" data-framer-name="Desktop 2" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"rgba(255, 255, 255, 0.1)","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"rgba(255, 255, 255, 0)","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
)))(1)}
                      </div>)}
                    </div>
                    <div className="framer-123wlka">
                      {c.steps[2] && (<div className="framer-dd4dy9-container">
                        {((k) => (active === k ? (
<div className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-u7b82f" data-border="true" data-framer-name="Desktop 1" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-43e12fc0-2708-44e1-b97f-f643a4a4a7dc, rgba(255, 255, 255, 0.03))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-41350212-a7bf-4726-bdc8-a9ad66e2bba8, rgba(255, 255, 255, 0.04))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                              <div className="framer-1j28j21" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                                <div className="framer-sridzb" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                  <p className="framer-text framer-styles-preset-hsw7qb" data-styles-preset="Bo_GdGAZH" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                    {c.steps[k]?.tag}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="framer-l9t40" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1r86tz6" data-styles-preset="hq8a_T1lX" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.steps[k]?.text}
                              </p>
                            </div>
                          </div>
                        </div>
) : (
<div {...pick(k)} className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-17pzoqo" data-border="true" data-framer-name="Desktop 2" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"rgba(255, 255, 255, 0.1)","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"rgba(255, 255, 255, 0)","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
)))(2)}
                      </div>)}
                    </div>
                    <div className="framer-1kc7sz6">
                      {c.steps[3] && (<div className="framer-206pxq-container">
                        {((k) => (active === k ? (
<div className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-u7b82f" data-border="true" data-framer-name="Desktop 1" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-43e12fc0-2708-44e1-b97f-f643a4a4a7dc, rgba(255, 255, 255, 0.03))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-41350212-a7bf-4726-bdc8-a9ad66e2bba8, rgba(255, 255, 255, 0.04))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                              <div className="framer-1j28j21" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                                <div className="framer-sridzb" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                  <p className="framer-text framer-styles-preset-hsw7qb" data-styles-preset="Bo_GdGAZH" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                    {c.steps[k]?.tag}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="framer-l9t40" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1r86tz6" data-styles-preset="hq8a_T1lX" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.steps[k]?.text}
                              </p>
                            </div>
                          </div>
                        </div>
) : (
<div {...pick(k)} className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-17pzoqo" data-border="true" data-framer-name="Desktop 2" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"rgba(255, 255, 255, 0.1)","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"rgba(255, 255, 255, 0)","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
)))(3)}
                      </div>)}
                    </div>
                  </div>
                </div>
              </div>
              <div className="ssr-variant hidden-aak1h0 hidden-72rtr7">
                <div className="framer-1qwibo7-container" style={{"opacity":"1","transform":"none"}}>
                  <div className="framer-M775h framer-1lff5ju framer-v-1kox3xe" data-framer-name="Mobile 1" style={{"width":"100%"}}>
                    <div className="framer-1u6f3fs" data-highlight="true" tabIndex="0">
                      {c.steps[0] && (<div className="framer-nh7bcb-container">
                        {((k) => (active === k ? (
<div className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-u7b82f" data-border="true" data-framer-name="Desktop 1" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-43e12fc0-2708-44e1-b97f-f643a4a4a7dc, rgba(255, 255, 255, 0.03))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-41350212-a7bf-4726-bdc8-a9ad66e2bba8, rgba(255, 255, 255, 0.04))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                              <div className="framer-1j28j21" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                                <div className="framer-sridzb" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                  <p className="framer-text framer-styles-preset-hsw7qb" data-styles-preset="Bo_GdGAZH" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                    {c.steps[k]?.tag}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="framer-l9t40" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1r86tz6" data-styles-preset="hq8a_T1lX" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.steps[k]?.text}
                              </p>
                            </div>
                          </div>
                        </div>
) : (
<div {...pick(k)} className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-17pzoqo" data-border="true" data-framer-name="Desktop 2" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"rgba(255, 255, 255, 0.1)","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"rgba(255, 255, 255, 0)","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
)))(0)}
                      </div>)}
                    </div>
                    <div className="framer-1gx6uqv" data-highlight="true" tabIndex="0">
                      {c.steps[1] && (<div className="framer-1qnjd63-container">
                        {((k) => (active === k ? (
<div className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-u7b82f" data-border="true" data-framer-name="Desktop 1" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-43e12fc0-2708-44e1-b97f-f643a4a4a7dc, rgba(255, 255, 255, 0.03))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-41350212-a7bf-4726-bdc8-a9ad66e2bba8, rgba(255, 255, 255, 0.04))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                              <div className="framer-1j28j21" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                                <div className="framer-sridzb" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                  <p className="framer-text framer-styles-preset-hsw7qb" data-styles-preset="Bo_GdGAZH" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                    {c.steps[k]?.tag}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="framer-l9t40" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1r86tz6" data-styles-preset="hq8a_T1lX" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.steps[k]?.text}
                              </p>
                            </div>
                          </div>
                        </div>
) : (
<div {...pick(k)} className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-17pzoqo" data-border="true" data-framer-name="Desktop 2" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"rgba(255, 255, 255, 0.1)","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"rgba(255, 255, 255, 0)","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
)))(1)}
                      </div>)}
                    </div>
                    <div className="framer-123wlka" data-highlight="true" tabIndex="0">
                      {c.steps[2] && (<div className="framer-dd4dy9-container">
                        {((k) => (active === k ? (
<div className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-u7b82f" data-border="true" data-framer-name="Desktop 1" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-43e12fc0-2708-44e1-b97f-f643a4a4a7dc, rgba(255, 255, 255, 0.03))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-41350212-a7bf-4726-bdc8-a9ad66e2bba8, rgba(255, 255, 255, 0.04))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                              <div className="framer-1j28j21" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                                <div className="framer-sridzb" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                  <p className="framer-text framer-styles-preset-hsw7qb" data-styles-preset="Bo_GdGAZH" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                    {c.steps[k]?.tag}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="framer-l9t40" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1r86tz6" data-styles-preset="hq8a_T1lX" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.steps[k]?.text}
                              </p>
                            </div>
                          </div>
                        </div>
) : (
<div {...pick(k)} className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-17pzoqo" data-border="true" data-framer-name="Desktop 2" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"rgba(255, 255, 255, 0.1)","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"rgba(255, 255, 255, 0)","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
)))(2)}
                      </div>)}
                    </div>
                    <div className="framer-1kc7sz6" data-highlight="true" tabIndex="0">
                      {c.steps[3] && (<div className="framer-206pxq-container">
                        {((k) => (active === k ? (
<div className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-u7b82f" data-border="true" data-framer-name="Desktop 1" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-43e12fc0-2708-44e1-b97f-f643a4a4a7dc, rgba(255, 255, 255, 0.03))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-41350212-a7bf-4726-bdc8-a9ad66e2bba8, rgba(255, 255, 255, 0.04))","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                              <div className="framer-1j28j21" data-border="true" style={{"--border-bottom-width":"1px","--border-color":"var(--token-8d5270b2-3ef8-45f9-aca7-edfb9ba84dc2, rgba(255, 255, 255, 0.2))","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}}>
                                <div className="framer-sridzb" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                  <p className="framer-text framer-styles-preset-hsw7qb" data-styles-preset="Bo_GdGAZH" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(26, 26, 26)))"}}>
                                    {c.steps[k]?.tag}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="framer-l9t40" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-1r86tz6" data-styles-preset="hq8a_T1lX" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                {c.steps[k]?.text}
                              </p>
                            </div>
                          </div>
                        </div>
) : (
<div {...pick(k)} className="framer-AVG0P framer-ewCAb framer-4sYUk framer-x5x2u framer-jPemf framer-PrPno framer-u7b82f framer-v-17pzoqo" data-border="true" data-framer-name="Desktop 2" data-highlight="true" style={{"--border-bottom-width":"1px","--border-color":"rgba(255, 255, 255, 0.1)","--border-left-width":"1px","--border-right-width":"1px","--border-style":"solid","--border-top-width":"1px","backgroundColor":"rgba(255, 255, 255, 0)","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopLeftRadius":"20px","borderTopRightRadius":"20px"}}>
                          <div className="framer-1iwnuvg">
                            <div className="framer-1ey2ato" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                              <p className="framer-text framer-styles-preset-17n3pxf" data-styles-preset="bPjyljBzb" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-0449e3ad-ea85-4da4-854b-661563415781, rgba(255, 255, 255, 0.4)))"}}>
                                {c.steps[k]?.num}
                              </p>
                            </div>
                          </div>
                          <div className="framer-1u0w8ks">
                            <div className="framer-19uiybr">
                              <div className="framer-zwn3aq" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                                <p className="framer-text framer-styles-preset-6t1nbp" data-styles-preset="Lr9nx70KW" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                                  {c.steps[k]?.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
)))(3)}
                      </div>)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="framer-1xkspx5" style={{"opacity":"1","transform":"none"}}>
              <div className="framer-1gv9fwh">
                <div className="framer-31orz9" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                  <p className="framer-text framer-styles-preset-n4t9aj" data-styles-preset="MZ1kxH2oS" dir="auto" style={{"--framer-text-color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))"}}>
                    {c.summary}
                  </p>
                </div>
              </div>
              <div className="ssr-variant">
                <div className="framer-1ssdyyq-container">
                  <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-vzksrk framer-1ygsj5w" data-framer-name="Secondary" href={c.build.href} onClick={build} aria-busy={pending} style={{"--border-bottom-width":"0px","--border-color":"rgba(0, 0, 0, 0)","--border-left-width":"0px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"0px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"16px","borderBottomRightRadius":"16px","borderTopLeftRadius":"16px","borderTopRightRadius":"16px"}}>
                    <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                      <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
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
                          {pending ? "Building…" : c.build.label}
                        </p>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="framer-18idrov">
            <div className="framer-1hsmao4">
              <div className="framer-16mkske" data-framer-component-type="RichTextContainer" style={{"transform":"none"}}>
                <h6 className="framer-text framer-styles-preset-1u6xmx3" data-styles-preset="nZqvsC0BW" dir="auto" style={{"--framer-text-color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))"}}>
                  {c.team.title}
                </h6>
              </div>
              <div className="framer-1qsikle">
                <div className="framer-zkz5w0 hidden-aak1h0 hidden-1gwjcs2" />
                <div className="framer-14rgplx">
                  <div className="framer-9avmpf" data-framer-component-type="RichTextContainer" style={{"opacity":"1","transform":"none"}}>
                    <p className="framer-text framer-styles-preset-ull0yy" data-styles-preset="VIzKoyd7y" dir="auto" style={{"--framer-text-color":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))"}}>
                      {c.team.intro}
                    </p>
                  </div>
                  <div className="ssr-variant">
                    <div className="framer-lde5ps-container" style={{"opacity":"1","transform":"none"}}>
                      <a className="framer-vm9ze framer-Za4l6 framer-PrkU3 framer-1wpq3gf framer-v-vzksrk framer-1ygsj5w" data-framer-name="Secondary" href={c.team.cta.href} style={{"--border-bottom-width":"0px","--border-color":"rgba(0, 0, 0, 0)","--border-left-width":"0px","--border-right-width":"0px","--border-style":"solid","--border-top-width":"0px","backgroundColor":"var(--token-d3af06b0-5cad-4c44-a925-0c22a061eaca, rgb(46, 46, 46))","width":"100%","borderBottomLeftRadius":"16px","borderBottomRightRadius":"16px","borderTopLeftRadius":"16px","borderTopRightRadius":"16px"}}>
                        <div className="framer-1emdssz" style={{"backgroundColor":"var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))","borderBottomLeftRadius":"14px","borderBottomRightRadius":"14px","borderTopLeftRadius":"14px","borderTopRightRadius":"14px"}}>
                          <div className="framer-x5l8-container" style={{"filter":"contrast(2) invert(0.95)","WebkitFilter":"contrast(2) invert(0.95)"}}>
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
                              {c.team.cta.label}
                            </p>
                          </div>
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="framer-116bwgd">
              <div className="ssr-variant hidden-1gwjcs2 hidden-aak1h0">
                {c.team.items[0] && (
<div className="framer-45lxkn-container">
                  <div className="framer-azibb framer-rOx4e framer-4sYUk framer-b2MlG framer-11kc4iy framer-v-11kc4iy" data-framer-name="Desktop" style={{"height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px","opacity":"1","transform":"none"}}>
                    <div className="framer-1t0s3vz" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <span className="notia-portrait">{c.team.items[0]?.badge}</span>
                      </div>
                      <div className="framer-9y77zj" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgba(255, 255, 255, 0.2)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    </div>
                    <div className="framer-1jsas86">
                      <div className="framer-1x2de0y" style={{"backgroundColor":"rgba(255, 255, 255, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                      <div className="framer-mpp004">
                        <div className="framer-ttblxd" data-framer-appear-id="ttblxd" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.team.items[0]?.title}
                          </h5>
                        </div>
                        <div className="framer-1840ean" data-framer-appear-id="1840ean" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5)))"}}>
                            {c.team.items[0]?.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-14x64ze" style={{"backgroundColor":"rgb(255, 255, 255)","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-1wzin1l">
                        <div className="framer-18rl3bs">
                          <div className="framer-xjc1mv">
                            <a className="framer-mzc1u0 framer-1abztvd" data-framer-name="X" href={c.team.items[0]?.href ?? "#"} aria-label={c.team.items[0]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-15ko5t3-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                            <a className="framer-9koiip framer-1abztvd" data-framer-name="Git" href={c.team.items[0]?.href ?? "#"} aria-label={c.team.items[0]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-vcmxzv-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M216,104v8a56.06,56.06,0,0,1-48.44,55.47A39.8,39.8,0,0,1,176,192v40a8,8,0,0,1-8,8H104a8,8,0,0,1-8-8V216H72a40,40,0,0,1-40-40A24,24,0,0,0,8,152a8,8,0,0,1,0-16,40,40,0,0,1,40,40,24,24,0,0,0,24,24H96v-8a39.8,39.8,0,0,1,8.44-24.53A56.06,56.06,0,0,1,56,112v-8a58.14,58.14,0,0,1,7.69-28.32A59.78,59.78,0,0,1,69.07,28,8,8,0,0,1,76,24a59.75,59.75,0,0,1,48,24h24a59.75,59.75,0,0,1,48-24,8,8,0,0,1,6.93,4,59.74,59.74,0,0,1,5.37,47.68A58,58,0,0,1,216,104Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                          </div>
                          <div className="framer-noxayh" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgb(0, 0, 0)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                        </div>
                        <div className="framer-1eekzba" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-1nxcxpz" data-styles-preset="Y89ltCi8G" dir="auto">
                            {c.team.items[0]?.note}
                          </p>
                        </div>
                      </div>
                      <div className="framer-ivx1fi">
                        <div className="framer-1wdmu5y" style={{"backgroundColor":"rgba(0, 0, 0, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                        <div className="framer-1ck66q1">
                          <div className="framer-h8tlu6" data-framer-appear-id="h8tlu6" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.81)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby01MDA=","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"13px","--framer-font-weight":"500","--framer-line-height":"1.6em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.81))","--framer-text-transform":"uppercase"}}>
                              {c.team.items[0]?.title}
                            </p>
                          </div>
                          <div className="framer-lk56u1" data-framer-appear-id="lk56u1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.7)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby1yZWd1bGFy","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"11px","--framer-letter-spacing":"-0.03em","--framer-line-height":"1.5em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.7))"}}>
                              {c.team.items[0]?.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="framer-44qbn6" style={{"filter":"grayscale(1)","mask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","WebkitFilter":"grayscale(1)","WebkitMask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","opacity":"0.3"}}>
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="4000" height="3000" sizes="(min-width: 1200px) 300.5px, (max-width: 809.98px) 300.5px, (min-width: 810px) and (max-width: 1199.98px) 300.5px" srcSet="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__563ea5d4.jpg 512w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__a1da8a41.jpg 1024w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__53ad34ae.jpg 2048w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg 4000w" src="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg" alt="purple and green light gradient" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
)}
              </div>
              <div className="ssr-variant hidden-72rtr7">
                {c.team.items[0] && (
<div className="framer-45lxkn-container">
                  <div className="framer-azibb framer-rOx4e framer-4sYUk framer-b2MlG framer-11kc4iy framer-v-1vx4qru" data-framer-name="Mobile default" data-highlight="true" tabIndex="0" style={{"height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px","opacity":"1","transform":"none"}}>
                    <div className="framer-1t0s3vz" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <span className="notia-portrait">{c.team.items[0]?.badge}</span>
                      </div>
                      <div className="framer-9y77zj" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgba(255, 255, 255, 0.2)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    </div>
                    <div className="framer-1jsas86">
                      <div className="framer-1x2de0y" style={{"backgroundColor":"rgba(255, 255, 255, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                      <div className="framer-mpp004">
                        <div className="framer-ttblxd" data-framer-appear-id="ttblxd" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.team.items[0]?.title}
                          </h5>
                        </div>
                        <div className="framer-1840ean" data-framer-appear-id="1840ean" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5)))"}}>
                            {c.team.items[0]?.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-14x64ze" style={{"backgroundColor":"rgb(255, 255, 255)","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-1wzin1l">
                        <div className="framer-18rl3bs">
                          <div className="framer-xjc1mv">
                            <a className="framer-mzc1u0 framer-1abztvd" data-framer-name="X" href={c.team.items[0]?.href ?? "#"} aria-label={c.team.items[0]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-15ko5t3-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                            <a className="framer-9koiip framer-1abztvd" data-framer-name="Git" href={c.team.items[0]?.href ?? "#"} aria-label={c.team.items[0]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-vcmxzv-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M216,104v8a56.06,56.06,0,0,1-48.44,55.47A39.8,39.8,0,0,1,176,192v40a8,8,0,0,1-8,8H104a8,8,0,0,1-8-8V216H72a40,40,0,0,1-40-40A24,24,0,0,0,8,152a8,8,0,0,1,0-16,40,40,0,0,1,40,40,24,24,0,0,0,24,24H96v-8a39.8,39.8,0,0,1,8.44-24.53A56.06,56.06,0,0,1,56,112v-8a58.14,58.14,0,0,1,7.69-28.32A59.78,59.78,0,0,1,69.07,28,8,8,0,0,1,76,24a59.75,59.75,0,0,1,48,24h24a59.75,59.75,0,0,1,48-24,8,8,0,0,1,6.93,4,59.74,59.74,0,0,1,5.37,47.68A58,58,0,0,1,216,104Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                          </div>
                          <div className="framer-noxayh" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgb(0, 0, 0)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                        </div>
                        <div className="framer-1eekzba" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-1nxcxpz" data-styles-preset="Y89ltCi8G" dir="auto">
                            {c.team.items[0]?.note}
                          </p>
                        </div>
                      </div>
                      <div className="framer-ivx1fi">
                        <div className="framer-1wdmu5y" style={{"backgroundColor":"rgba(0, 0, 0, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                        <div className="framer-1ck66q1">
                          <div className="framer-h8tlu6" data-framer-appear-id="h8tlu6" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.81)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby01MDA=","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"13px","--framer-font-weight":"500","--framer-line-height":"1.6em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.81))","--framer-text-transform":"uppercase"}}>
                              {c.team.items[0]?.title}
                            </p>
                          </div>
                          <div className="framer-lk56u1" data-framer-appear-id="lk56u1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.7)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby1yZWd1bGFy","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"11px","--framer-letter-spacing":"-0.03em","--framer-line-height":"1.5em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.7))"}}>
                              {c.team.items[0]?.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="framer-44qbn6" style={{"filter":"grayscale(1)","mask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","WebkitFilter":"grayscale(1)","WebkitMask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","opacity":"0.3"}}>
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="4000" height="3000" sizes="(min-width: 1200px) 300.5px, (max-width: 809.98px) 300.5px, (min-width: 810px) and (max-width: 1199.98px) 300.5px" srcSet="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__563ea5d4.jpg 512w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__a1da8a41.jpg 1024w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__53ad34ae.jpg 2048w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg 4000w" src="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg" alt="purple and green light gradient" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
)}
              </div>
              <div className="ssr-variant hidden-1gwjcs2 hidden-aak1h0">
                {c.team.items[1] && (
<div className="framer-45lxkn-container">
                  <div className="framer-azibb framer-rOx4e framer-4sYUk framer-b2MlG framer-11kc4iy framer-v-11kc4iy" data-framer-name="Desktop" style={{"height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px","opacity":"1","transform":"none"}}>
                    <div className="framer-1t0s3vz" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <span className="notia-portrait">{c.team.items[1]?.badge}</span>
                      </div>
                      <div className="framer-9y77zj" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgba(255, 255, 255, 0.2)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    </div>
                    <div className="framer-1jsas86">
                      <div className="framer-1x2de0y" style={{"backgroundColor":"rgba(255, 255, 255, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                      <div className="framer-mpp004">
                        <div className="framer-ttblxd" data-framer-appear-id="ttblxd" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.team.items[1]?.title}
                          </h5>
                        </div>
                        <div className="framer-1840ean" data-framer-appear-id="1840ean" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5)))"}}>
                            {c.team.items[1]?.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-14x64ze" style={{"backgroundColor":"rgb(255, 255, 255)","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-1wzin1l">
                        <div className="framer-18rl3bs">
                          <div className="framer-xjc1mv">
                            <a className="framer-mzc1u0 framer-1abztvd" data-framer-name="X" href={c.team.items[1]?.href ?? "#"} aria-label={c.team.items[1]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-15ko5t3-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                            <a className="framer-9koiip framer-1abztvd" data-framer-name="Git" href={c.team.items[1]?.href ?? "#"} aria-label={c.team.items[1]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-vcmxzv-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M216,104v8a56.06,56.06,0,0,1-48.44,55.47A39.8,39.8,0,0,1,176,192v40a8,8,0,0,1-8,8H104a8,8,0,0,1-8-8V216H72a40,40,0,0,1-40-40A24,24,0,0,0,8,152a8,8,0,0,1,0-16,40,40,0,0,1,40,40,24,24,0,0,0,24,24H96v-8a39.8,39.8,0,0,1,8.44-24.53A56.06,56.06,0,0,1,56,112v-8a58.14,58.14,0,0,1,7.69-28.32A59.78,59.78,0,0,1,69.07,28,8,8,0,0,1,76,24a59.75,59.75,0,0,1,48,24h24a59.75,59.75,0,0,1,48-24,8,8,0,0,1,6.93,4,59.74,59.74,0,0,1,5.37,47.68A58,58,0,0,1,216,104Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                          </div>
                          <div className="framer-noxayh" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgb(0, 0, 0)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                        </div>
                        <div className="framer-1eekzba" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-1nxcxpz" data-styles-preset="Y89ltCi8G" dir="auto">
                            {c.team.items[1]?.note}
                          </p>
                        </div>
                      </div>
                      <div className="framer-ivx1fi">
                        <div className="framer-1wdmu5y" style={{"backgroundColor":"rgba(0, 0, 0, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                        <div className="framer-1ck66q1">
                          <div className="framer-h8tlu6" data-framer-appear-id="h8tlu6" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.81)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby01MDA=","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"13px","--framer-font-weight":"500","--framer-line-height":"1.6em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.81))","--framer-text-transform":"uppercase"}}>
                              {c.team.items[1]?.title}
                            </p>
                          </div>
                          <div className="framer-lk56u1" data-framer-appear-id="lk56u1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.7)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby1yZWd1bGFy","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"11px","--framer-letter-spacing":"-0.03em","--framer-line-height":"1.5em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.7))"}}>
                              {c.team.items[1]?.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="framer-44qbn6" style={{"filter":"grayscale(1)","mask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","WebkitFilter":"grayscale(1)","WebkitMask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","opacity":"0.3"}}>
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="4000" height="3000" sizes="(min-width: 1200px) 300.5px, (max-width: 809.98px) 300.5px, (min-width: 810px) and (max-width: 1199.98px) 300.5px" srcSet="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__563ea5d4.jpg 512w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__a1da8a41.jpg 1024w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__53ad34ae.jpg 2048w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg 4000w" src="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg" alt="purple and green light gradient" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
)}
              </div>
              <div className="ssr-variant hidden-72rtr7">
                {c.team.items[1] && (
<div className="framer-45lxkn-container">
                  <div className="framer-azibb framer-rOx4e framer-4sYUk framer-b2MlG framer-11kc4iy framer-v-1vx4qru" data-framer-name="Mobile default" data-highlight="true" tabIndex="0" style={{"height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px","opacity":"1","transform":"none"}}>
                    <div className="framer-1t0s3vz" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <span className="notia-portrait">{c.team.items[1]?.badge}</span>
                      </div>
                      <div className="framer-9y77zj" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgba(255, 255, 255, 0.2)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    </div>
                    <div className="framer-1jsas86">
                      <div className="framer-1x2de0y" style={{"backgroundColor":"rgba(255, 255, 255, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                      <div className="framer-mpp004">
                        <div className="framer-ttblxd" data-framer-appear-id="ttblxd" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.team.items[1]?.title}
                          </h5>
                        </div>
                        <div className="framer-1840ean" data-framer-appear-id="1840ean" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5)))"}}>
                            {c.team.items[1]?.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-14x64ze" style={{"backgroundColor":"rgb(255, 255, 255)","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-1wzin1l">
                        <div className="framer-18rl3bs">
                          <div className="framer-xjc1mv">
                            <a className="framer-mzc1u0 framer-1abztvd" data-framer-name="X" href={c.team.items[1]?.href ?? "#"} aria-label={c.team.items[1]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-15ko5t3-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                            <a className="framer-9koiip framer-1abztvd" data-framer-name="Git" href={c.team.items[1]?.href ?? "#"} aria-label={c.team.items[1]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-vcmxzv-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M216,104v8a56.06,56.06,0,0,1-48.44,55.47A39.8,39.8,0,0,1,176,192v40a8,8,0,0,1-8,8H104a8,8,0,0,1-8-8V216H72a40,40,0,0,1-40-40A24,24,0,0,0,8,152a8,8,0,0,1,0-16,40,40,0,0,1,40,40,24,24,0,0,0,24,24H96v-8a39.8,39.8,0,0,1,8.44-24.53A56.06,56.06,0,0,1,56,112v-8a58.14,58.14,0,0,1,7.69-28.32A59.78,59.78,0,0,1,69.07,28,8,8,0,0,1,76,24a59.75,59.75,0,0,1,48,24h24a59.75,59.75,0,0,1,48-24,8,8,0,0,1,6.93,4,59.74,59.74,0,0,1,5.37,47.68A58,58,0,0,1,216,104Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                          </div>
                          <div className="framer-noxayh" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgb(0, 0, 0)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                        </div>
                        <div className="framer-1eekzba" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-1nxcxpz" data-styles-preset="Y89ltCi8G" dir="auto">
                            {c.team.items[1]?.note}
                          </p>
                        </div>
                      </div>
                      <div className="framer-ivx1fi">
                        <div className="framer-1wdmu5y" style={{"backgroundColor":"rgba(0, 0, 0, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                        <div className="framer-1ck66q1">
                          <div className="framer-h8tlu6" data-framer-appear-id="h8tlu6" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.81)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby01MDA=","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"13px","--framer-font-weight":"500","--framer-line-height":"1.6em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.81))","--framer-text-transform":"uppercase"}}>
                              {c.team.items[1]?.title}
                            </p>
                          </div>
                          <div className="framer-lk56u1" data-framer-appear-id="lk56u1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.7)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby1yZWd1bGFy","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"11px","--framer-letter-spacing":"-0.03em","--framer-line-height":"1.5em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.7))"}}>
                              {c.team.items[1]?.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="framer-44qbn6" style={{"filter":"grayscale(1)","mask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","WebkitFilter":"grayscale(1)","WebkitMask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","opacity":"0.3"}}>
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="4000" height="3000" sizes="(min-width: 1200px) 300.5px, (max-width: 809.98px) 300.5px, (min-width: 810px) and (max-width: 1199.98px) 300.5px" srcSet="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__563ea5d4.jpg 512w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__a1da8a41.jpg 1024w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__53ad34ae.jpg 2048w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg 4000w" src="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg" alt="purple and green light gradient" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
)}
              </div>
              <div className="ssr-variant hidden-1gwjcs2 hidden-aak1h0">
                {c.team.items[2] && (
<div className="framer-45lxkn-container">
                  <div className="framer-azibb framer-rOx4e framer-4sYUk framer-b2MlG framer-11kc4iy framer-v-11kc4iy" data-framer-name="Desktop" style={{"height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px","opacity":"1","transform":"none"}}>
                    <div className="framer-1t0s3vz" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <span className="notia-portrait">{c.team.items[2]?.badge}</span>
                      </div>
                      <div className="framer-9y77zj" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgba(255, 255, 255, 0.2)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    </div>
                    <div className="framer-1jsas86">
                      <div className="framer-1x2de0y" style={{"backgroundColor":"rgba(255, 255, 255, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                      <div className="framer-mpp004">
                        <div className="framer-ttblxd" data-framer-appear-id="ttblxd" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.team.items[2]?.title}
                          </h5>
                        </div>
                        <div className="framer-1840ean" data-framer-appear-id="1840ean" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5)))"}}>
                            {c.team.items[2]?.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-14x64ze" style={{"backgroundColor":"rgb(255, 255, 255)","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-1wzin1l">
                        <div className="framer-18rl3bs">
                          <div className="framer-xjc1mv">
                            <a className="framer-mzc1u0 framer-1abztvd" data-framer-name="X" href={c.team.items[2]?.href ?? "#"} aria-label={c.team.items[2]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-15ko5t3-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                            <a className="framer-9koiip framer-1abztvd" data-framer-name="Git" href={c.team.items[2]?.href ?? "#"} aria-label={c.team.items[2]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-vcmxzv-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M216,104v8a56.06,56.06,0,0,1-48.44,55.47A39.8,39.8,0,0,1,176,192v40a8,8,0,0,1-8,8H104a8,8,0,0,1-8-8V216H72a40,40,0,0,1-40-40A24,24,0,0,0,8,152a8,8,0,0,1,0-16,40,40,0,0,1,40,40,24,24,0,0,0,24,24H96v-8a39.8,39.8,0,0,1,8.44-24.53A56.06,56.06,0,0,1,56,112v-8a58.14,58.14,0,0,1,7.69-28.32A59.78,59.78,0,0,1,69.07,28,8,8,0,0,1,76,24a59.75,59.75,0,0,1,48,24h24a59.75,59.75,0,0,1,48-24,8,8,0,0,1,6.93,4,59.74,59.74,0,0,1,5.37,47.68A58,58,0,0,1,216,104Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                          </div>
                          <div className="framer-noxayh" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgb(0, 0, 0)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                        </div>
                        <div className="framer-1eekzba" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-1nxcxpz" data-styles-preset="Y89ltCi8G" dir="auto">
                            {c.team.items[2]?.note}
                          </p>
                        </div>
                      </div>
                      <div className="framer-ivx1fi">
                        <div className="framer-1wdmu5y" style={{"backgroundColor":"rgba(0, 0, 0, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                        <div className="framer-1ck66q1">
                          <div className="framer-h8tlu6" data-framer-appear-id="h8tlu6" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.81)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby01MDA=","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"13px","--framer-font-weight":"500","--framer-line-height":"1.6em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.81))","--framer-text-transform":"uppercase"}}>
                              {c.team.items[2]?.title}
                            </p>
                          </div>
                          <div className="framer-lk56u1" data-framer-appear-id="lk56u1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.7)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby1yZWd1bGFy","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"11px","--framer-letter-spacing":"-0.03em","--framer-line-height":"1.5em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.7))"}}>
                              {c.team.items[2]?.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="framer-44qbn6" style={{"filter":"grayscale(1)","mask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","WebkitFilter":"grayscale(1)","WebkitMask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","opacity":"0.3"}}>
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="4000" height="3000" sizes="(min-width: 1200px) 300.5px, (max-width: 809.98px) 300.5px, (min-width: 810px) and (max-width: 1199.98px) 300.5px" srcSet="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__563ea5d4.jpg 512w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__a1da8a41.jpg 1024w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__53ad34ae.jpg 2048w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg 4000w" src="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg" alt="purple and green light gradient" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
)}
              </div>
              <div className="ssr-variant hidden-72rtr7">
                {c.team.items[2] && (
<div className="framer-45lxkn-container">
                  <div className="framer-azibb framer-rOx4e framer-4sYUk framer-b2MlG framer-11kc4iy framer-v-1vx4qru" data-framer-name="Mobile default" data-highlight="true" tabIndex="0" style={{"height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px","opacity":"1","transform":"none"}}>
                    <div className="framer-1t0s3vz" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <span className="notia-portrait">{c.team.items[2]?.badge}</span>
                      </div>
                      <div className="framer-9y77zj" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgba(255, 255, 255, 0.2)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    </div>
                    <div className="framer-1jsas86">
                      <div className="framer-1x2de0y" style={{"backgroundColor":"rgba(255, 255, 255, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                      <div className="framer-mpp004">
                        <div className="framer-ttblxd" data-framer-appear-id="ttblxd" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.team.items[2]?.title}
                          </h5>
                        </div>
                        <div className="framer-1840ean" data-framer-appear-id="1840ean" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5)))"}}>
                            {c.team.items[2]?.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-14x64ze" style={{"backgroundColor":"rgb(255, 255, 255)","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-1wzin1l">
                        <div className="framer-18rl3bs">
                          <div className="framer-xjc1mv">
                            <a className="framer-mzc1u0 framer-1abztvd" data-framer-name="X" href={c.team.items[2]?.href ?? "#"} aria-label={c.team.items[2]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-15ko5t3-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                            <a className="framer-9koiip framer-1abztvd" data-framer-name="Git" href={c.team.items[2]?.href ?? "#"} aria-label={c.team.items[2]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-vcmxzv-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M216,104v8a56.06,56.06,0,0,1-48.44,55.47A39.8,39.8,0,0,1,176,192v40a8,8,0,0,1-8,8H104a8,8,0,0,1-8-8V216H72a40,40,0,0,1-40-40A24,24,0,0,0,8,152a8,8,0,0,1,0-16,40,40,0,0,1,40,40,24,24,0,0,0,24,24H96v-8a39.8,39.8,0,0,1,8.44-24.53A56.06,56.06,0,0,1,56,112v-8a58.14,58.14,0,0,1,7.69-28.32A59.78,59.78,0,0,1,69.07,28,8,8,0,0,1,76,24a59.75,59.75,0,0,1,48,24h24a59.75,59.75,0,0,1,48-24,8,8,0,0,1,6.93,4,59.74,59.74,0,0,1,5.37,47.68A58,58,0,0,1,216,104Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                          </div>
                          <div className="framer-noxayh" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgb(0, 0, 0)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                        </div>
                        <div className="framer-1eekzba" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-1nxcxpz" data-styles-preset="Y89ltCi8G" dir="auto">
                            {c.team.items[2]?.note}
                          </p>
                        </div>
                      </div>
                      <div className="framer-ivx1fi">
                        <div className="framer-1wdmu5y" style={{"backgroundColor":"rgba(0, 0, 0, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                        <div className="framer-1ck66q1">
                          <div className="framer-h8tlu6" data-framer-appear-id="h8tlu6" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.81)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby01MDA=","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"13px","--framer-font-weight":"500","--framer-line-height":"1.6em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.81))","--framer-text-transform":"uppercase"}}>
                              {c.team.items[2]?.title}
                            </p>
                          </div>
                          <div className="framer-lk56u1" data-framer-appear-id="lk56u1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.7)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby1yZWd1bGFy","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"11px","--framer-letter-spacing":"-0.03em","--framer-line-height":"1.5em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.7))"}}>
                              {c.team.items[2]?.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="framer-44qbn6" style={{"filter":"grayscale(1)","mask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","WebkitFilter":"grayscale(1)","WebkitMask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","opacity":"0.3"}}>
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="4000" height="3000" sizes="(min-width: 1200px) 300.5px, (max-width: 809.98px) 300.5px, (min-width: 810px) and (max-width: 1199.98px) 300.5px" srcSet="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__563ea5d4.jpg 512w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__a1da8a41.jpg 1024w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__53ad34ae.jpg 2048w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg 4000w" src="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg" alt="purple and green light gradient" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
)}
              </div>
              <div className="ssr-variant hidden-1gwjcs2 hidden-aak1h0">
                {c.team.items[3] && (
<div className="framer-45lxkn-container">
                  <div className="framer-azibb framer-rOx4e framer-4sYUk framer-b2MlG framer-11kc4iy framer-v-11kc4iy" data-framer-name="Desktop" style={{"height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px","opacity":"1","transform":"none"}}>
                    <div className="framer-1t0s3vz" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <span className="notia-portrait">{c.team.items[3]?.badge}</span>
                      </div>
                      <div className="framer-9y77zj" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgba(255, 255, 255, 0.2)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    </div>
                    <div className="framer-1jsas86">
                      <div className="framer-1x2de0y" style={{"backgroundColor":"rgba(255, 255, 255, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                      <div className="framer-mpp004">
                        <div className="framer-ttblxd" data-framer-appear-id="ttblxd" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.team.items[3]?.title}
                          </h5>
                        </div>
                        <div className="framer-1840ean" data-framer-appear-id="1840ean" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5)))"}}>
                            {c.team.items[3]?.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-14x64ze" style={{"backgroundColor":"rgb(255, 255, 255)","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-1wzin1l">
                        <div className="framer-18rl3bs">
                          <div className="framer-xjc1mv">
                            <a className="framer-mzc1u0 framer-1abztvd" data-framer-name="X" href={c.team.items[3]?.href ?? "#"} aria-label={c.team.items[3]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-15ko5t3-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                            <a className="framer-9koiip framer-1abztvd" data-framer-name="Git" href={c.team.items[3]?.href ?? "#"} aria-label={c.team.items[3]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-vcmxzv-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M216,104v8a56.06,56.06,0,0,1-48.44,55.47A39.8,39.8,0,0,1,176,192v40a8,8,0,0,1-8,8H104a8,8,0,0,1-8-8V216H72a40,40,0,0,1-40-40A24,24,0,0,0,8,152a8,8,0,0,1,0-16,40,40,0,0,1,40,40,24,24,0,0,0,24,24H96v-8a39.8,39.8,0,0,1,8.44-24.53A56.06,56.06,0,0,1,56,112v-8a58.14,58.14,0,0,1,7.69-28.32A59.78,59.78,0,0,1,69.07,28,8,8,0,0,1,76,24a59.75,59.75,0,0,1,48,24h24a59.75,59.75,0,0,1,48-24,8,8,0,0,1,6.93,4,59.74,59.74,0,0,1,5.37,47.68A58,58,0,0,1,216,104Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                          </div>
                          <div className="framer-noxayh" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgb(0, 0, 0)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                        </div>
                        <div className="framer-1eekzba" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-1nxcxpz" data-styles-preset="Y89ltCi8G" dir="auto">
                            {c.team.items[3]?.note}
                          </p>
                        </div>
                      </div>
                      <div className="framer-ivx1fi">
                        <div className="framer-1wdmu5y" style={{"backgroundColor":"rgba(0, 0, 0, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                        <div className="framer-1ck66q1">
                          <div className="framer-h8tlu6" data-framer-appear-id="h8tlu6" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.81)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby01MDA=","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"13px","--framer-font-weight":"500","--framer-line-height":"1.6em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.81))","--framer-text-transform":"uppercase"}}>
                              {c.team.items[3]?.title}
                            </p>
                          </div>
                          <div className="framer-lk56u1" data-framer-appear-id="lk56u1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.7)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby1yZWd1bGFy","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"11px","--framer-letter-spacing":"-0.03em","--framer-line-height":"1.5em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.7))"}}>
                              {c.team.items[3]?.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="framer-44qbn6" style={{"filter":"grayscale(1)","mask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","WebkitFilter":"grayscale(1)","WebkitMask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","opacity":"0.3"}}>
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="4000" height="3000" sizes="(min-width: 1200px) 300.5px, (max-width: 809.98px) 300.5px, (min-width: 810px) and (max-width: 1199.98px) 300.5px" srcSet="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__563ea5d4.jpg 512w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__a1da8a41.jpg 1024w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__53ad34ae.jpg 2048w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg 4000w" src="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg" alt="purple and green light gradient" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
)}
              </div>
              <div className="ssr-variant hidden-72rtr7">
                {c.team.items[3] && (
<div className="framer-45lxkn-container">
                  <div className="framer-azibb framer-rOx4e framer-4sYUk framer-b2MlG framer-11kc4iy framer-v-1vx4qru" data-framer-name="Mobile default" data-highlight="true" tabIndex="0" style={{"height":"100%","width":"100%","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px","opacity":"1","transform":"none"}}>
                    <div className="framer-1t0s3vz" style={{"borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                        <span className="notia-portrait">{c.team.items[3]?.badge}</span>
                      </div>
                      <div className="framer-9y77zj" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgba(255, 255, 255, 0.2)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                    </div>
                    <div className="framer-1jsas86">
                      <div className="framer-1x2de0y" style={{"backgroundColor":"rgba(255, 255, 255, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                      <div className="framer-mpp004">
                        <div className="framer-ttblxd" data-framer-appear-id="ttblxd" data-framer-component-type="RichTextContainer" style={{"--extracted-1lwpl3i":"var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <h5 className="framer-text framer-styles-preset-19f16e4" data-styles-preset="Y1LCF81gP" dir="auto" style={{"--framer-text-color":"var(--extracted-1lwpl3i, var(--token-7bbf4f4d-a8fb-4fe0-a164-a8cf2fd0048a, rgb(255, 255, 255)))"}}>
                            {c.team.items[3]?.title}
                          </h5>
                        </div>
                        <div className="framer-1840ean" data-framer-appear-id="1840ean" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5))","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-16efy98" data-styles-preset="aTR4zXYMS" dir="auto" style={{"--framer-text-color":"var(--extracted-r6o4lv, var(--token-68cb5350-d7de-4cae-b85f-81a8e1f86d99, rgba(255, 255, 255, 0.5)))"}}>
                            {c.team.items[3]?.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-14x64ze" style={{"backgroundColor":"rgb(255, 255, 255)","borderBottomLeftRadius":"20px","borderBottomRightRadius":"20px","borderTopRightRadius":"20px"}}>
                      <div className="framer-1wzin1l">
                        <div className="framer-18rl3bs">
                          <div className="framer-xjc1mv">
                            <a className="framer-mzc1u0 framer-1abztvd" data-framer-name="X" href={c.team.items[3]?.href ?? "#"} aria-label={c.team.items[3]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-15ko5t3-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                            <a className="framer-9koiip framer-1abztvd" data-framer-name="Git" href={c.team.items[3]?.href ?? "#"} aria-label={c.team.items[3]?.title} style={{"backgroundColor":"rgb(26, 26, 26)","borderBottomLeftRadius":"100%","borderBottomRightRadius":"100%","borderTopLeftRadius":"100%","borderTopRightRadius":"100%"}}>
                              <div className="framer-vcmxzv-container">
                                <div style={{"display":"contents"}}>
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" focusable="false" color="rgb(255, 255, 255)" style={{"userSelect":"none","width":"100%","height":"100%","display":"inline-block","fill":"rgb(255, 255, 255)","color":"rgb(255, 255, 255)","flexShrink":"0"}}>
                                    <g color="rgb(255, 255, 255)" weight="fill">
                                      <path d="M216,104v8a56.06,56.06,0,0,1-48.44,55.47A39.8,39.8,0,0,1,176,192v40a8,8,0,0,1-8,8H104a8,8,0,0,1-8-8V216H72a40,40,0,0,1-40-40A24,24,0,0,0,8,152a8,8,0,0,1,0-16,40,40,0,0,1,40,40,24,24,0,0,0,24,24H96v-8a39.8,39.8,0,0,1,8.44-24.53A56.06,56.06,0,0,1,56,112v-8a58.14,58.14,0,0,1,7.69-28.32A59.78,59.78,0,0,1,69.07,28,8,8,0,0,1,76,24a59.75,59.75,0,0,1,48,24h24a59.75,59.75,0,0,1,48-24,8,8,0,0,1,6.93,4,59.74,59.74,0,0,1,5.37,47.68A58,58,0,0,1,216,104Z" />
                                    </g>
                                  </svg>
                                </div>
                              </div>
                            </a>
                          </div>
                          <div className="framer-noxayh" data-border="true" style={{"--border-bottom-width":"4px","--border-color":"rgb(0, 0, 0)","--border-left-width":"4px","--border-right-width":"4px","--border-style":"solid","--border-top-width":"4px","borderBottomLeftRadius":"100px","borderBottomRightRadius":"100px","borderTopLeftRadius":"100px","borderTopRightRadius":"100px"}} />
                        </div>
                        <div className="framer-1eekzba" data-framer-component-type="RichTextContainer" style={{"--framer-link-text-color":"rgb(0, 153, 255)","--framer-link-text-decoration":"underline","transform":"none"}}>
                          <p className="framer-text framer-styles-preset-1nxcxpz" data-styles-preset="Y89ltCi8G" dir="auto">
                            {c.team.items[3]?.note}
                          </p>
                        </div>
                      </div>
                      <div className="framer-ivx1fi">
                        <div className="framer-1wdmu5y" style={{"backgroundColor":"rgba(0, 0, 0, 0.1)","borderBottomLeftRadius":"10px","borderBottomRightRadius":"10px","borderTopLeftRadius":"10px","borderTopRightRadius":"10px"}} />
                        <div className="framer-1ck66q1">
                          <div className="framer-h8tlu6" data-framer-appear-id="h8tlu6" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.81)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby01MDA=","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"13px","--framer-font-weight":"500","--framer-line-height":"1.6em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.81))","--framer-text-transform":"uppercase"}}>
                              {c.team.items[3]?.title}
                            </p>
                          </div>
                          <div className="framer-lk56u1" data-framer-appear-id="lk56u1" data-framer-component-type="RichTextContainer" style={{"--extracted-r6o4lv":"rgba(0, 0, 0, 0.7)","--framer-paragraph-spacing":"0px","opacity":"1","transform":"none"}}>
                            <p dir="auto" className="framer-text" style={{"--font-selector":"R0Y7SUJNIFBsZXggTW9uby1yZWd1bGFy","--framer-font-family":"\"IBM Plex Mono\", monospace","--framer-font-size":"11px","--framer-letter-spacing":"-0.03em","--framer-line-height":"1.5em","--framer-text-alignment":"left","--framer-text-color":"var(--extracted-r6o4lv, rgba(0, 0, 0, 0.7))"}}>
                              {c.team.items[3]?.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="framer-44qbn6" style={{"filter":"grayscale(1)","mask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","WebkitFilter":"grayscale(1)","WebkitMask":"linear-gradient(0deg, rgb(0, 0, 0) 45.722480292792795%, rgba(0, 0, 0, 0) 100%) add","opacity":"0.3"}}>
                        <div style={{"position":"absolute","borderRadius":"inherit","cornerShape":"inherit","top":"0","right":"0","bottom":"0","left":"0"}} data-framer-background-image-wrapper="true">
                          <img decoding="async" loading="lazy" width="4000" height="3000" sizes="(min-width: 1200px) 300.5px, (max-width: 809.98px) 300.5px, (min-width: 810px) and (max-width: 1199.98px) 300.5px" srcSet="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__563ea5d4.jpg 512w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__a1da8a41.jpg 1024w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__53ad34ae.jpg 2048w,/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg 4000w" src="/_ext/framerusercontent.com/images/ssKw1Uch7OIVz4Suw9U15iwfys__69e7336e.jpg" alt="purple and green light gradient" style={{"display":"block","width":"100%","height":"100%","borderRadius":"inherit","cornerShape":"inherit","objectPosition":"center","objectFit":"cover"}} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
)}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="framer-1lp9ggh" />
    </section>
  );
}
