import {layoutDiagramLabels,polylineMidpoint} from "@/domain/diagram-labels";
import {useId} from 'react';
import type {StudyDiagram as Diagram} from '@/domain/study-diagram';
function ticks(min:number,max:number){const raw=(max-min)/5,power=10**Math.floor(Math.log10(raw));const step=([1,2,2.5,5,10].find(v=>v*power>=raw) ?? 10)*power;const start=Math.ceil(min/step)*step;return Array.from({length:Math.min(12,Math.max(0,Math.floor((max-start)/step+1.000001)))},(_,i)=>Number((start+i*step).toPrecision(12)));}
export function StudyDiagram({diagram:d}:{diagram:Diagram|null|undefined}){
 const id=useId().replace(/:/g,'');
 if(!d)return null;
 const width=680,height=400,pad=54,plotWidth=width-2*pad,plotHeight=height-2*pad;
 const uniform=Math.min(plotWidth/(d.xMax-d.xMin),plotHeight/(d.yMax-d.yMin));
 const sx=d.kind==='illustration'?uniform:plotWidth/(d.xMax-d.xMin),sy=d.kind==='illustration'?uniform:plotHeight/(d.yMax-d.yMin);
 const x=(v:number)=>pad+(plotWidth-(d.xMax-d.xMin)*sx)/2+(v-d.xMin)*sx;
 const y=(v:number)=>height-pad-(plotHeight-(d.yMax-d.yMin)*sy)/2-(v-d.yMin)*sy;
 const axisX=x(Math.max(d.xMin,Math.min(d.xMax,0))),axisY=y(Math.max(d.yMin,Math.min(d.yMax,0)));
 const tick=(v:number)=>Number(v.toPrecision(4)).toString();
 const paths=d.paths.map(p=>({...p,pixels:p.points.map(v=>({x:x(v.x),y:y(v.y)}))}));
 const labels=layoutDiagramLabels([...d.labels.map(l=>({text:l.text,x:x(l.x),y:y(l.y),explicit:true})),...d.circles.filter(c=>c.label).map(c=>({text:c.label,x:x(c.x),y:y(c.y)-c.r*sy-10})),...paths.filter(p=>p.label).map(p=>{const mid=polylineMidpoint(p.pixels);return {text:p.label,x:mid.x,y:mid.y-12};})],paths.flatMap(p=>p.pixels.slice(1).map((b,i)=>({a:p.pixels[i],b}))),width,height);

 return <figure className="notia-question-diagram"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={`${id}-title`}><title id={`${id}-title`}>{d.caption}</title><defs><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs>
 {d.kind==='graph'&&<g className="notia-diagram-axes">{ticks(d.xMin,d.xMax).map(v=><g key={v}><line x1={x(v)} y1={pad} x2={x(v)} y2={height-pad} className="notia-diagram-grid"/><text x={x(v)} y={axisY+20} textAnchor="middle">{tick(v)}</text></g>)}{ticks(d.yMin,d.yMax).map(v=><g key={v}><line x1={pad} y1={y(v)} x2={width-pad} y2={y(v)} className="notia-diagram-grid"/><text x={axisX-10} y={y(v)+5} textAnchor="end">{tick(v)}</text></g>)}<line x1={pad} y1={axisY} x2={width-pad+14} y2={axisY} markerEnd={`url(#${id}-arrow)`}/><line x1={axisX} y1={height-pad} x2={axisX} y2={pad-14} markerEnd={`url(#${id}-arrow)`}/><text x={width-pad} y={axisY-12} textAnchor="end">{d.xLabel}</text><text x={axisX+12} y={pad-18}>{d.yLabel}</text></g>}
 {paths.map((p,i)=><g key={i} className={`notia-diagram-path notia-diagram-${p.style}`}><polyline points={p.pixels.map(v=>`${v.x},${v.y}`).join(' ')} fill="none" markerEnd={p.style==='arrow'?`url(#${id}-arrow)`:undefined}/></g>)}
 {d.circles.map((c,i)=><g key={i} className="notia-diagram-object"><ellipse cx={x(c.x)} cy={y(c.y)} rx={c.r*sx} ry={c.r*sy} fill={c.filled?'#dce7cf':d.kind==='graph'?'#fff':'none'}/></g>)}
 {labels.map((l,i)=><g key={i}>{Math.hypot(l.left+l.width/2-l.anchorX,l.top+14-l.anchorY)>44&&<line className="notia-diagram-leader" x1={l.anchorX} y1={l.anchorY} x2={l.left+l.width/2} y2={l.top+l.height/2}/>}<text className="notia-diagram-label" x={l.left+l.width/2} y={l.top+14} textAnchor="middle">{l.lines.map((line,j)=><tspan key={j} x={l.left+l.width/2} dy={j?18:0}>{line}</tspan>)}</text></g>)}

 </svg><figcaption>{d.caption.split(/(?<=[.!?])\s/)[0].slice(0,180)}{d.kind==='illustration'&&<span>Illustration · not to scale</span>}</figcaption></figure>;
}
