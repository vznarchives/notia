import { expect, it } from "vitest";
import { groupMath203Syllabus, MATH203_OUTLINE_CODES } from "@/domain/math203-syllabus";
it("keeps all 24 syllabus sections once and separates extras without changing saved IDs or parents", () => {
  expect(MATH203_OUTLINE_CODES.size).toBe(24);
  const nodes=[...MATH203_OUTLINE_CODES,"1.1","2.3","4.2"].map(code=>({id:`topic-${code}`,parentId:"saved-chapter",level:"topic",code,title:code}));
  const grouped=groupMath203Syllabus(nodes);
  const topics=grouped.filter(node=>node.level==="topic");
  expect(topics).toHaveLength(27);
  expect(new Set(topics.map(node=>node.id)).size).toBe(27);
  expect(topics.filter(node=>node.parentId==="math203-extra-study").map(node=>node.code)).toEqual(["1.1","2.3","4.2"]);
  expect(nodes.every(node=>node.parentId==="saved-chapter")).toBe(true);
  expect(topics.find(node=>node.code==="2.1")?.parentId).toBe("math203-study-group-2");
});
