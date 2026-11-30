"use client";
import { useState, useTransition } from "react";
import { saveResultAction } from "@/app/actions";
export interface ExamGrade {id:string;title:string;kind:string;date:string;maxPoints:number;result:{score:number|null;maxPoints:number;status:string;verified:boolean}|null}
export function ExamGradeCard({exam}:{exam:ExamGrade}) {
  const [score,setScore]=useState(exam.result?.score?.toString() ?? ""),[max,setMax]=useState(String(exam.result?.maxPoints ?? exam.maxPoints)),[editing,setEditing]=useState(false),[message,setMessage]=useState(""),[pending,start]=useTransition();
  const recorded=exam.result?.status==="graded" && exam.result.score!==null;
  return <article id={`exam-${exam.id}`} className="notia-exam-grade"><div className="notia-exam-grade-heading"><h4>{exam.title}</h4><span>{exam.date}</span></div><p className="notia-exam-grade-score">{recorded ? `${Math.round(exam.result!.score!/exam.result!.maxPoints*1000)/10}%` : exam.result?.status==="excused" ? "Excused" : exam.result?.status==="missed_zero" ? "Missed · 0%" : "Not recorded"}</p>{recorded && <p>{exam.result!.score} / {exam.result!.maxPoints}{!exam.result!.verified ? " · Needs confirmation" : ""}</p>}
    {editing ? <form onSubmit={e=>{e.preventDefault();start(async()=>{const result=await saveResultAction(exam.id,{score:Number(score),maxPoints:Number(max),status:"graded"});if(result.ok){setEditing(false);setMessage("Grade saved.");}else setMessage(result.error);});}}><div><label>Score<input type="number" min="0" step="0.01" max={Number(max)||undefined} required value={score} onChange={e=>setScore(e.target.value)}/></label><label>Out of<input type="number" min="0.01" step="0.01" required value={max} onChange={e=>setMax(e.target.value)}/></label></div><div><button className="notia-primary-action" disabled={pending || !score.trim()}>Save grade</button><button className="notia-secondary-action" type="button" disabled={pending} onClick={()=>setEditing(false)}>Cancel</button></div></form> : <button className="notia-secondary-action" onClick={()=>setEditing(true)}>{recorded ? "Edit grade" : "Enter grade"}</button>}
    {message && <p role="status">{message}</p>}
  </article>;
}
