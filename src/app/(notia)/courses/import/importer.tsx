"use client";
import { useState, useTransition, type InputHTMLAttributes } from "react";
import { useRouter } from "next/navigation";
import { previewMaterials, saveMaterials } from "./actions";
import type { CourseDraft, StoredDraft } from "@/server/materials/import";
const field = "w-full rounded-[10px] border border-border bg-background px-3 py-2 text-sm";
function Input(p: InputHTMLAttributes<HTMLInputElement>) { return <input {...p} className={field}/>; }
export function MaterialImporter() {
    const [draft, setDraft] = useState<(StoredDraft & {
        id: string;
    }) | null>(null), [proposal, setProposal] = useState<CourseDraft | null>(null), [error, setError] = useState(""), [pending, start] = useTransition();
    const router = useRouter();
    return <div className="mx-auto max-w-3xl space-y-5">
 {!draft ? <form className="nx-card space-y-4 p-6" action={f => start(async () => { setError(""); const r = await previewMaterials(f); if (!r.ok)
            return setError(r.error); setDraft(r.result); setProposal(r.result.proposal); })}>
 <label className="block space-y-2">Choose a ZIP or files<Input type="file" name="files" multiple required accept=".zip,.pdf,.docx,.txt,.md,.csv,.json"/></label>
 <label className="block space-y-2">Or choose a folder<input className={field} type="file" multiple onChange={e => { const input = e.currentTarget; const form = input.form!; const f = new FormData(); for (const file of Array.from(input.files ?? []))
            f.append("files", file, file.webkitRelativePath || file.name); start(async () => { setError(""); const r = await previewMaterials(f); if (!r.ok)
            return setError(r.error); setDraft(r.result); setProposal(r.result.proposal); }); form.reset(); }} {...{ webkitdirectory: "" } as Record<string, string>}/></label>
 <p className="text-sm text-muted-foreground">Up to 50 files; 3.5 MB uploaded, 16 MB expanded. Text and Word documents are extracted. PDFs have a partial text preview; scanned pages and equations may need transcription. Originals are saved privately.</p>
 <button disabled={pending} className="rounded-[10px] bg-primary px-4 py-2 text-primary-foreground">{pending ? "Reading materials…" : "Review course"}</button></form> : proposal && <form className="nx-card space-y-5 p-6" onSubmit={e => { e.preventDefault(); start(async () => { setError(""); const r = await saveMaterials(draft.id, proposal); if (!r.ok)
            return setError(r.error); router.push(`/courses/${r.result.courseId}`); }); }}>
 <h2 className="text-xl">Review your course</h2><p className="text-sm text-muted-foreground">Suggestions are unverified until you save. Check every topic against the original. Dates and grading weights are left blank unless supplied in a course manifest; add them from your syllabus.</p>
 <label className="block">Course code<Input required value={proposal.code} onChange={e => setProposal({ ...proposal, code: e.target.value })}/></label>
 <label className="block">Course title<Input required value={proposal.title} onChange={e => setProposal({ ...proposal, title: e.target.value })}/></label>
 <h3>Source documents</h3>{draft.documents.map(d => <details key={d.id} className="rounded-lg border border-border p-3"><summary>{d.name}</summary>{d.warning && <p className="py-2 text-sm">{d.warning}</p>}<pre className="max-h-64 overflow-auto whitespace-pre-wrap text-xs">{d.text || "No text extracted. Consult the original and enter topics below."}</pre></details>)}
 <h3>Topics ({proposal.topics.length})</h3>{proposal.topics.map((t, i) => <div key={i} className="flex flex-wrap gap-2"><Input aria-label={`Topic ${i + 1}`} required value={t.title} onChange={e => setProposal({ ...proposal, topics: proposal.topics.map((x, j) => j === i ? { ...x, title: e.target.value } : x) })}/><select className={field} aria-label={`Source for topic ${i + 1}`} value={t.source} onChange={e => setProposal({ ...proposal, topics: proposal.topics.map((x, j) => j === i ? { ...x, source: e.target.value } : x) })}>{draft.documents.map(d => <option key={d.id}>{d.name}</option>)}</select><button type="button" onClick={() => setProposal({ ...proposal, topics: proposal.topics.filter((_, j) => j !== i) })}>Remove topic</button></div>)}
 <button type="button" onClick={() => setProposal({ ...proposal, topics: [...proposal.topics, { title: "", source: draft.documents[0].name }] })}>+ Add topic</button>
 <h3>Assessments and grading weights</h3>{proposal.assessments.map((a, i) => <div key={i} className="space-y-2 rounded-lg border border-border p-3"><Input aria-label="Assessment title" required value={a.title} onChange={e => setProposal({ ...proposal, assessments: proposal.assessments.map((x, j) => j === i ? { ...x, title: e.target.value } : x) })}/><label>Date (optional)<Input type="date" value={a.date} onChange={e => setProposal({ ...proposal, assessments: proposal.assessments.map((x, j) => j === i ? { ...x, date: e.target.value } : x) })}/></label><label>Weight % (optional)<Input type="number" min="0" max="100" step="any" value={a.weight ?? ""} onChange={e => setProposal({ ...proposal, assessments: proposal.assessments.map((x, j) => j === i ? { ...x, weight: e.target.value === "" ? null : Number(e.target.value) } : x) })}/></label><select aria-label="Assessment source" className={field} value={a.source} onChange={e => setProposal({ ...proposal, assessments: proposal.assessments.map((x, j) => j === i ? { ...x, source: e.target.value } : x) })}>{draft.documents.map(d => <option key={d.id}>{d.name}</option>)}</select><button type="button" onClick={() => setProposal({ ...proposal, assessments: proposal.assessments.filter((_, j) => j !== i) })}>Remove assessment</button></div>)}
 <button type="button" onClick={() => setProposal({ ...proposal, assessments: [...proposal.assessments, { title: "", date: "", weight: null, source: draft.documents[0].name }] })}>+ Add assessment</button>
 <div><button disabled={pending} className="rounded-[10px] bg-primary px-4 py-2 text-primary-foreground">{pending ? "Saving…" : "Confirm and create course"}</button></div></form>}
 {error && <p role="alert" className="rounded-lg border border-border p-3">{error}</p>}</div>;
}
