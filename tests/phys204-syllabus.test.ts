import { expect, it } from "vitest";
import { FALL_2026_COURSES } from "@/server/import/fall2026-data";
import { PHYS204_STUDY_GROUPS,groupPhys204Syllabus,phys204Category } from "@/domain/phys204-syllabus";
it("places all 40 outline-backed physics topics once in actual physics categories while preserving saved records",()=>{
 const course=FALL_2026_COURSES.find(c=>c.code==="PHYS204")!;
 const topics=course.chapters.flatMap(c=>c.lessons ?? []).flatMap(l=>l.topics).map(t=>({id:t.key,parentId:"saved-lesson",level:"topic",code:t.code ?? null,title:t.title}));
 expect(topics).toHaveLength(40);
 const groups=groupPhys204Syllabus(topics),result=groups.filter(n=>n.level==="topic");
 expect(result).toHaveLength(40);expect(new Set(result.map(t=>t.id)).size).toBe(40);expect(groups.filter(n=>n.level==="chapter")).toHaveLength(PHYS204_STUDY_GROUPS.length);
 expect(topics.every(t=>t.parentId==="saved-lesson")).toBe(true);expect(result.every(t=>t.parentId!=="phys204-extra-study")).toBe(true);
 expect(phys204Category("5.2")).toBe("Statics & equilibrium");expect(phys204Category("12.2")).toBe("Oscillations & simple harmonic motion");
});
