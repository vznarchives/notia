export type DiagramLabelCandidate={text:string;x:number;y:number;explicit?:boolean};
export type DiagramSegment={a:{x:number;y:number};b:{x:number;y:number}};
export type PlacedDiagramLabel=DiagramLabelCandidate&{left:number;top:number;width:number;height:number;lines:string[];anchorX:number;anchorY:number};
const normalized=(s:string)=>s.toLowerCase().replace(/\s+/g,'');
function overlap(a:{left:number;top:number;width:number;height:number},b:{left:number;top:number;width:number;height:number}){return Math.max(0,Math.min(a.left+a.width+5,b.left+b.width+5)-Math.max(a.left-5,b.left-5))*Math.max(0,Math.min(a.top+a.height+4,b.top+b.height+4)-Math.max(a.top-4,b.top-4));}
function crosses(s:DiagramSegment,b:{left:number;top:number;width:number;height:number}){let lo=0,hi=1;const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y;for(const [p,q] of [[-dx,s.a.x-b.left],[dx,b.left+b.width-s.a.x],[-dy,s.a.y-b.top],[dy,b.top+b.height-s.a.y]]){if(p===0){if(q<0)return false;}else {const r=q/p;if(p<0)lo=Math.max(lo,r);else hi=Math.min(hi,r);if(lo>hi)return false;}}return true;}
function wrap(text:string){const lines:string[]=[];let line='';for(const word of text.trim().split(/\s+/)){if((line+' '+word).trim().length>36&&line){lines.push(line);line=word;}else line=(line+' '+word).trim();}if(line)lines.push(line);return lines;}
/** Place plain SVG labels once, avoiding neighbouring labels and drawn lines. */
export function layoutDiagramLabels(input:DiagramLabelCandidate[],segments:DiagramSegment[],width=680,height=400){
 const descriptions=input.map(l=>l.text.toLowerCase().trim());const unique=new Map<string,DiagramLabelCandidate>();
 for(const label of [...input].sort((a,b)=>Number(!!b.explicit)-Number(!!a.explicit))){const text=label.text.trim();if(!text)continue;const key=normalized(text);if([...unique.values()].some(l=>normalized(l.text)===key&&Math.hypot(l.x-label.x,l.y-label.y)<96))continue;if(/^[a-z]{4,}$/i.test(text)&&descriptions.some(x=>x.length>text.length&&x.split(/\s+/).includes(text.toLowerCase())))continue;unique.set(`${key}:${unique.size}`,{...label,text});}
 const labels=[...unique.values()].sort((a,b)=>Number(b.text.length<=3)-Number(a.text.length<=3)||a.text.length-b.text.length);
 const placed:PlacedDiagramLabel[]=[];const offsets=[0,-18,18,-36,36,-54,54,-72,72].flatMap(dy=>[0,-24,24,-48,48,-72,72].map(dx=>({dx,dy}))).sort((a,b)=>a.dx*a.dx+a.dy*a.dy-b.dx*b.dx-b.dy*b.dy);
 for(const l of labels){const lines=wrap(l.text),w=Math.max(16,Math.min(304,Math.max(...lines.map(x=>x.length))*7.8)),h=lines.length*18;let best:PlacedDiagramLabel|undefined,bestScore=Infinity;
  for(const {dx,dy} of offsets){const box={left:Math.max(8,Math.min(width-w-8,l.x-w/2+dx)),top:Math.max(8,Math.min(height-h-8,l.y-14+dy)),width:w,height:h};const collisions=placed.reduce((n,p)=>n+overlap(box,p),0),lineHits=segments.filter(s=>crosses(s,box)).length,score=collisions*1000+lineHits*100+(dx*dx+dy*dy)/100;
   if(score<bestScore){bestScore=score;best={...l,...box,lines,anchorX:l.x,anchorY:l.y};}if(score===0)break;
  }if(best)placed.push(best);
 }return placed;
}
export function polylineMidpoint(points:{x:number;y:number}[]){const lengths=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,p.y-points[i].y));let remaining=lengths.reduce((a,b)=>a+b,0)/2;for(let i=0;i<lengths.length;i++){if(remaining<=lengths[i]){const t=lengths[i]?remaining/lengths[i]:0;return {x:points[i].x+(points[i+1].x-points[i].x)*t,y:points[i].y+(points[i+1].y-points[i].y)*t};}remaining-=lengths[i];}return points[0];}
