"use client";
import { useRef, useState } from "react";
import type { StudyCourse } from "@/domain/ai-study";

export function TopicTabs({course,value,onChange,disabled}:{course:StudyCourse|undefined;value:string[];onChange:(value:string[])=>void;disabled:boolean}) {
  const [search,setSearch]=useState(""),[filter,setFilter]=useState("all"),[draft,setDraft]=useState<string[]|null>(null);
  const dialog=useRef<HTMLDialogElement>(null),searchInput=useRef<HTMLInputElement>(null);
  const topics=(course?.topics ?? []).filter(t=>t.confirmed).sort((a,b)=>a.label.localeCompare(b.label,undefined,{numeric:true}));
  const matches=topics.filter(t=>t.label.toLowerCase().includes(search.trim().toLowerCase()) && (filter==="all" || (filter==="new" ? !t.attempts : t.attempts>0)));
  const selected=topics.filter(t=>value.includes(t.id));
  function open(){setDraft(value.length?[...value]:null);setSearch("");dialog.current?.showModal();searchInput.current?.focus();}
  function toggle(id:string){setDraft(old=>old?.includes(id)?old.filter(x=>x!==id):[...(old??[]),id]);}
  function apply(){onChange(draft??[]);dialog.current?.close();}
  return <div className="notia-topic-selector"><button type="button" className="notia-choose-topic" aria-haspopup="dialog" disabled={disabled} onClick={open}><span><small>Topics</small><strong>{!selected.length?"All course topics":selected.length===1?selected[0].label:`${selected.length} topics selected`}</strong></span><span>Choose topics <span aria-hidden>⌄</span></span></button>{selected.length>1&&<p className="notia-selected-topic-summary">{selected.slice(0,3).map(t=>t.label).join(" · ")}{selected.length>3?` · +${selected.length-3} more`:""}</p>}<dialog ref={dialog} className="notia-topic-dialog" aria-labelledby="choose-topic-title"><header><div><h2 id="choose-topic-title">Choose topics</h2><p>{course?.code} · Select one or several topics</p></div><button type="button" aria-label="Close topic chooser" onClick={()=>dialog.current?.close()}>✕</button></header>
    <div className="notia-topic-browser"><label><span className="sr-only">Find a topic</span><input ref={searchInput} type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search topics…" disabled={disabled}/></label>
    <div className="notia-topic-filters" role="group" aria-label="Filter topics">{[{id:"all",label:"All"},{id:"new",label:"Not assessed"},{id:"assessed",label:"Assessed"}].map(f=><button type="button" key={f.id} aria-pressed={filter===f.id} disabled={disabled} onClick={()=>setFilter(f.id)}>{f.label}</button>)}</div>
    <div className="notia-topic-selection-tools"><button type="button" aria-pressed={draft===null} onClick={()=>setDraft(null)}>All course topics</button><button type="button" disabled={!matches.length} onClick={()=>setDraft(old=>[...new Set([...(old??[]),...matches.map(t=>t.id)])])}>Select shown</button><button type="button" onClick={()=>setDraft([])}>Clear</button></div>
    {draft===null&&<p className="notia-topic-selection-note">All topics included. Tick individual topics to create a custom set.</p>}
    <div className="notia-topic-tabs-list notia-topic-multiselect" role="group" aria-label="Topics to include">{matches.map(topic=>{
      const code=topic.label.match(/^\d+(?:\.\d+)*\s+/)?.[0].trim(),title=code ? topic.label.slice(code.length).trim() : topic.label;
      return <label key={topic.id} className="notia-topic-option" data-selected={draft?.includes(topic.id)||undefined}><input type="checkbox" checked={draft?.includes(topic.id)??false} onChange={()=>toggle(topic.id)} disabled={disabled}/>{code&&<span className="notia-topic-code">{code}</span>}<span className="notia-topic-label"><strong>{title}</strong><small>{topic.attempts?`${topic.attempts} saved answers`:"Not assessed yet"}</small></span></label>;
    })}{!matches.length&&<p>No matching topics.</p>}</div></div>
    <footer className="notia-topic-dialog-footer"><span aria-live="polite">{draft===null?`All ${topics.length} topics`: `${draft.length} topics selected`}</span><button type="button" className="notia-primary-action" disabled={disabled||draft?.length===0} onClick={apply}>{draft===null?"Use all topics":`Use ${draft.length} ${draft.length===1?"topic":"topics"}`}</button></footer>
  </dialog></div>;
}
