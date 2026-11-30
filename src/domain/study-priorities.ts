import type {StudyCourse} from './ai-study';
export function studyPriorities(course:StudyCourse|undefined){
 const topics=course?.topics.filter(t=>t.confirmed)??[];
 const priorities=topics.filter(t=>t.attempts>0&&!['secure','proficient'].includes(t.band)&&(t.band==='emerging'||t.band==='developing'||(t.incorrectAttempts??0)>0||((t.assistedAttempts??0)>0&&!(t.independentCorrect??0)))).map(t=>({...t,reason:t.band==='emerging'?'Build understanding with a guided review.':t.band==='developing'?'Practise a fresh question to strengthen this skill.':(t.incorrectAttempts??0)>0?'Missed in saved practice · More evidence needed.':'Try a fresh question without notes.',rank:t.band==='emerging'?0:t.band==='developing'?1:(t.incorrectAttempts??0)>0?2:3})).sort((a,b)=>a.rank-b.rank||(a.masteryScore??1)-(b.masteryScore??1)||a.label.localeCompare(b.label));
 return {priorities,unassessed:topics.filter(t=>!t.attempts).length};
}
