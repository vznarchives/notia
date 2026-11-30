import { NxTabs } from "./page-header";
export function CourseWorkspaceTabs({active}:{active:"courses"|"grades"}) { return <NxTabs label="Course workspace" active={active} tabs={[{key:"courses",label:"Courses",href:"/courses"},{key:"grades",label:"Grades",href:"/grades"}]}/>; }
export function StudyWorkspaceTabs({active}:{active:"ai"|"focus"}) { return <NxTabs label="Study workspace" active={active} tabs={[{key:"ai",label:"Practice",href:"/ai-study"},{key:"focus",label:"Focus timer",href:"/focus"}]}/>; }
