import {validateStudyDiagram,type StudyDiagram} from './study-diagram';

/** A fixed topology prevents disconnected strings in the common table/Atwood comparison. */
export function pulleyComparisonDiagram(prompt:string):StudyDiagram|null {
 if(!/\btable\b/i.test(prompt)||!/\batwood\b/i.test(prompt)||!/\bsetup\s+A\b/i.test(prompt)||!/\bsetup\s+B\b/i.test(prompt))return null;
 // Use only masses explicitly given in setup A; symbols remain valid for symbolic questions.
 const setupA=prompt.split(/setup\s+A\s*:/i)[1]?.split(/setup\s+B\s*:/i)[0]??'';
 const setupB=prompt.split(/setup\s+B\s*:/i)[1]??'';
 if(!/\btable\b/i.test(setupA)||!/\batwood\b/i.test(setupB))return null;
 const plain=setupA.replace(/\\(?:mathrm|text)\{([^}]+)\}/g,'$1').replace(/\\[,;! ]|[${}]/g,' ');
 const masses=[...plain.matchAll(/(\d+(?:\.\d+)?)\s*kg\b/g)].map(m=>`${m[1]} kg`);
 const [large,small]=masses.length>=2?masses:['M','m'];
 const line=(points:{x:number;y:number}[]):StudyDiagram['paths'][number]=>({points,style:'line',label:''});
 const rectangle=(x:number,y:number,w:number,h:number)=>line([{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h},{x,y}]);
 const arc=(cx:number,cy:number,start:number,end:number)=>Array.from({length:17},(_,i)=>{const a=(start+(end-start)*i/16)*Math.PI/180;return {x:cx+Math.cos(a),y:cy+Math.sin(a)};});
 return validateStudyDiagram({kind:'illustration',caption:`Setup A: ${large} on a frictionless table, connected over an edge pulley to hanging ${small}. Setup B: the same masses hang on opposite sides of a fixed pulley (Atwood machine).`,xLabel:'',yLabel:'',xMin:0,xMax:24,yMin:0,yMax:12,
 paths:[
  line([{x:1,y:5},{x:8,y:5},{x:8,y:1}]),rectangle(3,5,2,1.5),rectangle(8.8,1,1.4,1.5),
  line([{x:5,y:6.5},...arc(8.5,5.5,90,0),{x:9.5,y:2.5}]),
  line([{x:16.5,y:10.5},{x:19.5,y:10.5}]),line([{x:18,y:10.5},{x:18,y:8}]),
  rectangle(16.3,3.5,1.4,1.5),rectangle(18.3,3.5,1.4,1.5),
  line([{x:17,y:5},...arc(18,8,180,0),{x:19,y:5}]),
 ],circles:[{x:8.5,y:5.5,r:1,filled:false,label:''},{x:18,y:8,r:1,filled:false,label:''}],
 labels:[{x:5,y:11,text:'Setup A'},{x:18,y:11.5,text:'Setup B'},{x:4,y:7.5,text:large},{x:10.5,y:1.7,text:small},{x:16,y:2.5,text:large},{x:20,y:2.5,text:small}]});
}
