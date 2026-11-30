"use client";
import { useId, useRef, useState } from "react";
export function StudyPicker({label,value,options,onChange,disabled=false,placeholder="Choose a topic"}:{label:string;value:string;options:{id:string;label:string}[];onChange:(value:string)=>void;disabled?:boolean;placeholder?:string}) {
  const dialog=useRef<HTMLDialogElement>(null), trigger=useRef<HTMLButtonElement>(null), id=useId();
  const [query,setQuery]=useState("");
  const selected=options.find(o=>o.id===value), matches=options.filter(o=>o.label.toLowerCase().includes(query.trim().toLowerCase()));
  function close(){dialog.current?.close();trigger.current?.focus();}
  return <div className="notia-study-picker"><span id={`${id}-label`}>{label}</span><button type="button" ref={trigger} aria-haspopup="dialog" aria-labelledby={`${id}-label ${id}-value`} disabled={disabled} onClick={()=>{setQuery("");dialog.current?.showModal();}}><span id={`${id}-value`}>{selected?.label ?? placeholder}</span><span aria-hidden>⌄</span></button>
    <dialog ref={dialog} className="notia-study-picker-dialog" aria-labelledby={`${id}-title`} onClick={e=>{if(e.target===e.currentTarget)close();}} onClose={()=>trigger.current?.focus()}>
      <div className="notia-study-picker-inner"><div className="notia-study-picker-heading"><h2 id={`${id}-title`}>Choose {label.toLowerCase()}</h2><button type="button" onClick={close} aria-label={`Close ${label.toLowerCase()} picker`}>✕</button></div>
      <label htmlFor={`${id}-search`}>Search {label.toLowerCase()}<input id={`${id}-search`} type="search" autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder={label==="Topic" ? "Try chain rule or 3.6…" : "Search subjects…"}/></label><p className="notia-study-caption">{matches.length} {matches.length===1 ? "result" : "results"}</p>
      <ul className="notia-study-picker-options">{matches.map(o=><li key={o.id}><button type="button" aria-pressed={o.id===value} onClick={()=>{onChange(o.id);close();}}><span>{o.label}</span>{o.id===value && <span aria-hidden>✓</span>}</button></li>)}</ul>{!matches.length && <p>No matches. Try a topic name or section number.</p>}
    </div></dialog>
  </div>;
}
