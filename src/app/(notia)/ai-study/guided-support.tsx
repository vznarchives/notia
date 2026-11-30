import { BookOpen, Lightbulb, Sigma } from "lucide-react";
import { StudyMath } from "@/components/study-math";

/** Optional help stays together, separate from answer submission and question navigation. */
export function GuidedSupport({pending,hint,formulas,onHint,onFormulas,onSolution}:{pending:boolean;hint:string;formulas:string;onHint:()=>void;onFormulas:()=>void;onSolution:()=>void}) {
  return <section className="notia-guided-help" aria-label="Help with this question">
    <header><h3>Help with this question</h3><span>Optional · No effect on Progress</span></header>
    <div className="notia-guided-controls">
      {hint ? <a href="#study-guided-hint"><Lightbulb size={18} aria-hidden/>View hint</a> : <button type="button" disabled={pending} onClick={onHint}><Lightbulb size={18} aria-hidden/>Get a hint</button>}
      {formulas ? <a href="#study-guided-formulas"><Sigma size={18} aria-hidden/>View formulas</a> : <button type="button" disabled={pending} onClick={onFormulas}><Sigma size={18} aria-hidden/>Useful formulas</button>}
      <button type="button" className="notia-help-solution" disabled={pending} onClick={onSolution}><BookOpen size={18} aria-hidden/>Worked solution</button>
    </div>
    {hint && <div id="study-guided-hint" className="notia-guided-reveal"><strong>Hint</strong><StudyMath text={hint}/></div>}
    {formulas && <details open id="study-guided-formulas" className="notia-result-disclosure"><summary><strong>Useful formulas</strong></summary><div className="notia-guided-reveal"><StudyMath text={formulas}/></div></details>}
  </section>;
}
