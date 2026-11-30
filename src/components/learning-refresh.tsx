"use client";
import { useEffect,useRef } from "react";
import { useRouter } from "next/navigation";
/** Refresh server data after an external save without interrupting client form/timer state. */
export function LearningRefresh(){
 const router=useRouter(),last=useRef<string|null|undefined>(undefined);
 useEffect(()=>{
  const controller=new AbortController();let checking=false;
  async function check(){
   // Keep the current question, submitted working and solution visible until manual navigation.
   // The next check after leaving the question will pick up any deferred activity.
   if(document.visibilityState!=="visible"||checking||document.querySelector('.notia-study-active'))return;checking=true;
   try{const response=await fetch("/api/connect/activity",{cache:"no-store",signal:controller.signal});if(!response.ok)return;
    const result: {last:string|null}=await response.json();
    if(last.current!==undefined&&last.current!==result.last)router.refresh();last.current=result.last;
   }catch{/* Offline or signed out: normal navigation still refreshes server data. */}finally{checking=false;}
  }
  void check();const timer=setInterval(check,30_000);window.addEventListener("focus",check);document.addEventListener("visibilitychange",check);
  return()=>{controller.abort();clearInterval(timer);window.removeEventListener("focus",check);document.removeEventListener("visibilitychange",check);};
 },[router]);
 return null;
}
