/** Fall 2026 outline sections, regrouped for study using the user's seven-category checklist. */
export const MATH203_STUDY_GROUPS = [
  { title: "Functions, graphs & trigonometry", codes: ["1.2", "1.3", "1.5", "1.6"] },
  { title: "Limits & continuity", codes: ["2.2", "2.4", "2.5", "2.6"] },
  { title: "Derivative foundations & rules", codes: ["2.1", "3.1", "3.2", "3.3", "3.5", "3.6", "3.7", "3.8", "3.9"] },
  { title: "Related rates & approximation", codes: ["3.10", "3.11"] },
  { title: "Advanced limit techniques", codes: ["4.5"] },
  { title: "Function analysis & curve sketching", codes: ["4.1", "4.3", "4.4"] },
  { title: "Optimization", codes: ["4.6"] },
] as const;
export const MATH203_OUTLINE_CODES = new Set<string>(MATH203_STUDY_GROUPS.flatMap(group => [...group.codes]));
interface StudyNode {id: string; parentId: string | null; level: string; code: string | null; title: string; status?: string}

/** Presentation only: record IDs and saved parent relationships are never changed in the database. */
export function groupMath203Syllabus(nodes: StudyNode[]): StudyNode[] {
  const topics = nodes.filter(node => node.level === "topic" || node.level === "subtopic");
  const assigned = new Set<string>();
  const grouped: StudyNode[] = [];
  for (const [index, group] of MATH203_STUDY_GROUPS.entries()) {
    const id = `math203-study-group-${index}`;
    grouped.push({id,parentId:null,level:"chapter",code:null,title:group.title});
    for (const code of group.codes) {
      for (const topic of topics.filter(topic => topic.code === code)) {
        assigned.add(topic.id);
        grouped.push({...topic,parentId:id,...(code === "3.9" ? {title:"Inverse trigonometric functions"} : {})});
      }
    }
  }
  const extras = topics.filter(topic => !assigned.has(topic.id));
  if (extras.length) {
    const id = "math203-extra-study";
    grouped.push({id,parentId:null,level:"chapter",code:null,title:"Additional study material"});
    grouped.push(...extras.map(topic => ({...topic,parentId:id})));
  }
  grouped.push(...nodes.filter(node => node.level === "objective" && node.parentId && topics.some(topic => topic.id === node.parentId)));
  return grouped;
}
