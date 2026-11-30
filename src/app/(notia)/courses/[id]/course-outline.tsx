import { OutlineControls } from "./outline-controls";
import Link from "next/link";
import { BAND_LABEL, type MasteryBand } from "@/domain/mastery";
import { isMastered, masteryPercentage, percentage } from "@/domain/progress";
import { PercentBar } from "../../progress/topic-progress";
import { TopicButton } from "../../topic-panel";

interface Node { id: string; parentId: string | null; level: string; code: string | null; title: string; status?: string }
interface Mastery { band: string; score: number | null }

/** Read the syllabus first. Editing, source paths and confidence controls live elsewhere. */
export function CourseOutline({ nodes, mastery, reviewNotes }: { nodes: Node[]; mastery: Record<string, Mastery>; reviewNotes?: Record<string, string> }) {
  const children = new Map<string | null, Node[]>();
  for (const node of nodes) children.set(node.parentId, [...(children.get(node.parentId) ?? []), node]);
  const topicsUnder = (id: string, seen = new Set<string>()): Node[] => {
    if (seen.has(id)) return [];
    seen.add(id);
    const node = nodes.find(n => n.id === id);
    if (!node) return [];
    return [...(["topic", "subtopic"].includes(node.level) ? [node] : []), ...(children.get(id) ?? []).flatMap(child => topicsUnder(child.id, seen))];
  };
  const roots = nodes.filter(n => !n.parentId);
  const renderTopic = (node: Node) => {
    const m = mastery[node.id];
    const band = (m?.band ?? "not_enough_evidence") as MasteryBand;
    const score = masteryPercentage({ band, score: m?.score ?? null });
    return <div key={node.id} className="notia-course-topic">
      <div><h4>{node.code && <span>{node.code}</span>}{node.title}</h4>{node.code && reviewNotes?.[node.code] && <p className="notia-topic-review">{reviewNotes[node.code]}</p>}{node.status && node.status !== "confirmed" && <p className="notia-topic-scope">Extra study material · Confirm exam scope</p>}</div>
      <div className="notia-course-mastery"><div><span>{BAND_LABEL[band]}</span>{score !== null && <strong>{score}%</strong>}</div><PercentBar value={score} label={`Mastery for ${node.title}`} /></div>
      <div className="notia-course-topic-actions"><Link href={`/focus?topic=${node.id}`} className="notia-secondary-action">Study</Link><Link href={`/ai-study?topic=${node.id}`} className="notia-primary-action">Assess</Link><TopicButton topicId={node.id} label={`Details for ${node.title}`} className="notia-secondary-action">Details</TopicButton></div>
    </div>;
  };
  const renderChildren = (parent: Node, seen = new Set<string>()): React.ReactNode => {
    if (seen.has(parent.id)) return null;
    const next = new Set(seen).add(parent.id);
    return (children.get(parent.id) ?? []).filter(n => n.level !== "objective").map(node => ["topic", "subtopic"].includes(node.level)
      ? <div key={node.id}>{renderTopic(node)}{renderChildren(node, next)}</div>
      : <section key={node.id} className="notia-course-lesson"><h3>{node.code && <span>{node.code} · </span>}{node.title}</h3>{renderChildren(node, next)}</section>);
  };
  return <OutlineControls><div className="notia-course-outline">{roots.map(root => {
    if (root.level === "topic" || root.level === "subtopic") return <section key={root.id} className="nx-card">{renderTopic(root)}{renderChildren(root)}</section>;
    const topics = topicsUnder(root.id);
    const mastered = topics.filter(t => isMastered((mastery[t.id]?.band ?? "not_enough_evidence") as MasteryBand)).length;
    return <details key={root.id} className="nx-card notia-course-chapter">
      <summary><div><h2>{root.code && <span>{root.code} · </span>}{root.title}</h2><p>{topics.length} topics · {mastered} mastered</p></div><div className="notia-chapter-progress"><span>{percentage(mastered, topics.length)}%</span><PercentBar value={percentage(mastered, topics.length)} label={`${root.title} topics mastered`} /></div><span aria-hidden className="notia-chapter-chevron">⌄</span></summary>
      <div>{renderChildren(root)}</div>
    </details>;
  })}</div></OutlineControls>;
}
