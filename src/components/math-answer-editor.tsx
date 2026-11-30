"use client";
import { useEffect, useRef, useState } from "react";
import { StudyMath } from "./study-math";
import type { MathfieldElement } from "mathlive";
export function MathAnswerEditor({value,onChange,disabled=false,label="Math answer",compact=false}:{value:string;onChange:(value:string)=>void;disabled?:boolean;label?:string;compact?:boolean}) {
  const host=useRef<HTMLDivElement>(null), field=useRef<MathfieldElement|null>(null), latest=useRef({value,disabled,label,onChange});
  useEffect(()=>{latest.current={value,disabled,label,onChange};},[value,disabled,label,onChange]);
  const [ready,setReady]=useState(false),[failed,setFailed]=useState(false);
  useEffect(()=>{
    let disposed=false;
    let cleanup:()=>void=()=>{};
    import("mathlive").then(({MathfieldElement})=>{
      if(disposed || !host.current) return;
      MathfieldElement.fontsDirectory="/mathlive/fonts";
      MathfieldElement.soundsDirectory=null;
      const mf=new MathfieldElement();
      mf.setAttribute("aria-label",latest.current.label);
      mf.mathModeSpace=String.raw`\;`;
      mf.mathVirtualKeyboardPolicy="manual";
      mf.value=latest.current.value;mf.readOnly=latest.current.disabled;
      const input=()=>latest.current.onChange(mf.value);
      mf.addEventListener("input",input);
      host.current.appendChild(mf);
      // Keybindings are available after the editor mounts. Keep unit slashes linear.
      mf.keybindings=mf.keybindings.map(binding=>binding.ifMode==="math" && ["/","[NumpadDivide]"].includes(binding.key) ? {...binding,command:["insert","/"]} : binding);
      field.current=mf;setReady(true);
      cleanup=()=>{mf.removeEventListener("input",input);mf.remove();field.current=null;};
    }).catch(()=>{if(!disposed)setFailed(true);});
    return ()=>{disposed=true;cleanup();};
  },[]);
  useEffect(()=>{if(field.current){if(field.current.value!==value)field.current.value=value;field.current.readOnly=disabled;}},[value,disabled]);
  function insert(latex:string){field.current?.focus();field.current?.insert(latex);if(field.current)onChange(field.current.value);}
  return <div className={`notia-math-editor${compact ? " notia-math-editor-compact" : ""}`}><span className="notia-math-editor-label"><StudyMath inline text={label}/></span><div ref={host} className="notia-math-editor-field"/>{!ready && !failed && <p role="status">Loading equation editor…</p>}{failed && <label>{label} (LaTeX)<textarea value={value} onChange={e=>onChange(e.target.value)} disabled={disabled}/></label>}
    {!compact && <div role="group" aria-label="Insert maths" className="notia-math-toolbar"><button type="button" disabled={!ready||disabled} onClick={()=>insert(String.raw`\frac{#?}{#?}`)}>Fraction</button><button type="button" disabled={!ready||disabled} onClick={()=>insert(String.raw`\sqrt{#?}`)}>Square root</button><button type="button" disabled={!ready||disabled} onClick={()=>insert("^{2}")}>x²</button><button type="button" disabled={!ready||disabled} onClick={()=>insert(String.raw`\begin{pmatrix}#?&#?\\#?&#?\end{pmatrix}`)}>Matrix</button></div>}<details className="notia-math-symbols"><summary>Symbols &amp; intervals</summary><div role="group" aria-label={`Symbols for ${label}`}>{[{label:"≠",name:"Not equal to",latex:String.raw`\ne `},{label:"∈",name:"Is an element of",latex:String.raw`\in `},{label:"ℝ",name:"Real numbers",latex:String.raw`\mathbb{R}`},{label:"∞",name:"Infinity",latex:String.raw`\infty`},{label:"−∞",name:"Negative infinity",latex:String.raw`-\infty`},{label:"≤",name:"Less than or equal to",latex:String.raw`\le `},{label:"≥",name:"Greater than or equal to",latex:String.raw`\ge `},{label:"∪",name:"Union",latex:String.raw`\cup `},{label:"∩",name:"Intersection",latex:String.raw`\cap `},{label:"(a, b)",name:"Open interval",latex:String.raw`\left(#?,#?\right)`},{label:"[a, b]",name:"Closed interval",latex:String.raw`\left[#?,#?\right]`},{label:"m/s",name:"Metres per second",latex:String.raw`\mathrm{m}/\mathrm{s}`},{label:"m/s²",name:"Metres per second squared",latex:String.raw`\mathrm{m}/\mathrm{s}^{2}`},{label:"Words",name:"Insert text with spaces",latex:String.raw`\text{#?}`}].map(s=><button key={s.name} type="button" aria-label={s.name} disabled={!ready||disabled} onClick={()=>insert(s.latex)}>{s.label}</button>)}</div></details>{!compact && <p className="notia-study-caption">Type units normally, like m/s^2. The / key stays a slash; use Fraction for a stacked fraction.</p>}
  </div>;
}
