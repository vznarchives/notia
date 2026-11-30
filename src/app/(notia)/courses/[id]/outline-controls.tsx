"use client";
import { useRef } from "react";

export function OutlineControls({children}: {children: React.ReactNode}) {
  const container = useRef<HTMLDivElement>(null);
  const toggle = (open: boolean) => container.current?.querySelectorAll<HTMLDetailsElement>("details.notia-course-chapter").forEach(section => { section.open = open; });
  return <div ref={container}><div className="notia-outline-controls"><span>Full topic list</span><div><button type="button" onClick={() => toggle(true)}>Expand all</button><button type="button" onClick={() => toggle(false)}>Collapse all</button></div></div>{children}</div>;
}
