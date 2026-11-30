/** Study categories derived from the Fall 2026 PHYS 204 outline's selected topics and agenda. */
export const PHYS204_STUDY_GROUPS = [
 {title:"Kinematics in one dimension",codes:["1.1","1.2","1.3","2.1","2.2","2.3","2.4"]},
 {title:"Vectors, two-dimensional motion & projectiles",codes:["3.1","3.2","3.3","3.4"]},
 {title:"Forces & Newton’s laws",codes:["4.1","4.2","4.3","5.1","5.3","5.4"]},
 {title:"Circular motion & angular kinematics",codes:["6.1","6.2","6.3"]},
 {title:"Work, energy & power",codes:["7.1","7.2","7.3","7.4","8.1","8.2","8.3","8.4"]},
 {title:"Momentum & collisions",codes:["9.1","9.2","9.3"]},
 {title:"Torque, rotational dynamics & angular momentum",codes:["10.1","10.2","10.3","11.3","12.1"]},
 {title:"Statics & equilibrium",codes:["5.2","11.1","11.2"]},
 {title:"Oscillations & simple harmonic motion",codes:["12.2"]},
] as const;
export function phys204Category(code:string|null){return PHYS204_STUDY_GROUPS.find(g=>(g.codes as readonly string[]).includes(code ?? ""))?.title ?? "Additional study material";}
interface Node {id:string;parentId:string|null;level:string;code:string|null;title:string;status?:string}
/** Display grouping only. Topic IDs, sources, lessons, prerequisites, and progress stay intact in storage. */
export function groupPhys204Syllabus(nodes:Node[]):Node[]{
 const topics=nodes.filter(n=>n.level==="topic"||n.level==="subtopic"),assigned=new Set<string>(),result:Node[]=[];
 for(const [index,group] of PHYS204_STUDY_GROUPS.entries()){
  const id=`phys204-study-category-${index}`,mine=topics.filter(t=>(group.codes as readonly string[]).includes(t.code ?? ""));
  if(!mine.length)continue;
  result.push({id,parentId:null,level:"chapter",code:null,title:group.title});
  result.push(...mine.map(t=>{assigned.add(t.id);return {...t,parentId:id};}));
 }
 const extras=topics.filter(t=>!assigned.has(t.id));
 if(extras.length){const id="phys204-extra-study";result.push({id,parentId:null,level:"chapter",code:null,title:"Additional study material"},...extras.map(t=>({...t,parentId:id})));}
 return result;
}
