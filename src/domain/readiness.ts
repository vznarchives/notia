/**
 * Exam readiness per course, from evidence only. Deliberately a small set of stated rules rather than
 * a percentage: coverage alone never makes a course "ready", and with too little evidence the answer
 * is "Readiness not yet established".
 */
export type ReadinessStatus = "not_established" | "early" | "developing" | "on_track" | "strong";

export const READINESS_LABEL: Record<ReadinessStatus, string> = {
  not_established: "Not yet established",
  early: "Early",
  developing: "Developing",
  on_track: "On track",
  strong: "Strong",
};

export interface ReadinessInput {
  /** confirmed, examinable topics */
  topics: number;
  /** coverage past "Not started" */
  encountered: number;
  /** coverage "Independently tested" or "Covered" */
  tested: number;
  /** demonstrated mastery "Proficient" or "Secure" */
  mastered: number;
  /** topics with any mastery band (enough attempts to judge) */
  assessed: number;
  reviewsDue: number;
  openMistakes: number;
  /** days since the most recent attempt on any topic of the course, null if none */
  lastEvidenceDays: number | null;
  /** most recent practice exam score in %, null if none */
  latestPracticePct: number | null;
}

export interface Readiness {
  status: ReadinessStatus;
  /** the facts behind the status, in plain words */
  why: string[];
}

const ORDER: ReadinessStatus[] = ["not_established", "early", "developing", "on_track", "strong"];
const pct = (n: number, d: number) => (d ? n / d : 0);
const down = (s: ReadinessStatus): ReadinessStatus => (s === "early" || s === "not_established" ? s : ORDER[ORDER.indexOf(s) - 1]);

export function readiness(x: ReadinessInput): Readiness {
  if (!x.topics) return { status: "not_established", why: ["No confirmed examinable topics yet."] };
  const tested = pct(x.tested, x.topics);
  const mastered = pct(x.mastered, x.topics);
  const why = [`${x.tested} of ${x.topics} topics independently tested`, `${x.mastered} of ${x.topics} mastered`];
  if (x.assessed < 3 || tested < 0.2) {
    return { status: "not_established", why: [`Only ${x.assessed} of ${x.topics} topics have enough independent evidence to judge.`] };
  }
  let status: ReadinessStatus =
    tested >= 0.9 && mastered >= 0.75 && x.reviewsDue === 0 && x.openMistakes <= 2
      ? "strong"
      : tested >= 0.7 && mastered >= 0.5 && x.reviewsDue <= 3
        ? "on_track"
        : tested >= 0.4 || mastered >= 0.25
          ? "developing"
          : "early";
  if (x.reviewsDue) why.push(`${x.reviewsDue} review${x.reviewsDue === 1 ? "" : "s"} due`);
  if (x.openMistakes) why.push(`${x.openMistakes} unresolved mistake${x.openMistakes === 1 ? "" : "s"}`);
  if (x.lastEvidenceDays != null && x.lastEvidenceDays > 21) {
    status = down(status);
    why.push(`latest evidence is ${x.lastEvidenceDays} days old`);
  }
  if (x.latestPracticePct != null) {
    why.push(`latest practice exam ${x.latestPracticePct}%`);
    if (x.latestPracticePct < 50 && ORDER.indexOf(status) > ORDER.indexOf("developing")) status = "developing";
  }
  return { status, why };
}
