import {z} from 'zod';
const coordinate=z.number().min(-1000000).max(1000000);
const point=z.object({x:coordinate,y:coordinate});
/** Data-only diagrams: no generated HTML, SVG markup, scripts, or executable formulas. */
export const studyDiagramSchema=z.object({
 kind:z.enum(['graph','illustration']),
 caption:z.string().min(1).max(500),
 xLabel:z.string().max(60),yLabel:z.string().max(60),
 xMin:coordinate,xMax:coordinate,yMin:coordinate,yMax:coordinate,
 paths:z.array(z.object({points:z.array(point).min(2).max(96),style:z.enum(['curve','line','dashed','arrow']),label:z.string().max(60)})).max(12),
 circles:z.array(z.object({x:coordinate,y:coordinate,r:z.number().positive().max(1000000),filled:z.boolean(),label:z.string().max(60)})).max(10),
 labels:z.array(z.object({x:coordinate,y:coordinate,text:z.string().min(1).max(80)})).max(16),
});
export type StudyDiagram=z.infer<typeof studyDiagramSchema>;
/** Spatial setups need a figure even when their geometry is also described in words. */
export function requiresStudyDiagram(prompt:string){
 return /\b(pulleys?|atwood|incline[ds]?|inclined plane|projectile|circular (?:motion|path)|free.body diagram)\b/i.test(prompt)
  || /\b(?:shown|following|given)\s+(?:graph|figure|diagram)\b/i.test(prompt)
  || /\b(?:connected|joined)\b[\s\S]{0,100}\b(?:string|rope|cord)\b/i.test(prompt);
}
export function validateStudyDiagram(d:StudyDiagram){
 const inside=(p:{x:number;y:number})=>p.x>=d.xMin&&p.x<=d.xMax&&p.y>=d.yMin&&p.y<=d.yMax;
 if(d.xMax<=d.xMin||d.yMax<=d.yMin||(!d.paths.length&&!d.circles.length)||d.paths.some(p=>p.points.some(v=>!inside(v)))||d.labels.some(p=>!inside(p))||d.circles.some(c=>!inside({x:c.x-c.r,y:c.y-c.r})||!inside({x:c.x+c.r,y:c.y+c.r})))throw new Error('The generated question diagram was incomplete. Try another question.');
 return d;
}
